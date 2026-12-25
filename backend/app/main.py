import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect, status
from fastapi.middleware.cors import CORSMiddleware

from .auth import get_auth_mode, init_auth, require_roles, verify_optional_user
from .config import settings
from .db import repo
from .ml import ml_engine
from .schemas import (
    AdvanceCounterRequest,
    AnalyticsResponse,
    BookTokenRequest,
    BootstrapResponse,
    PredictionResponse,
    PredictRequest,
)
from .ws import ws_manager

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("queueless")


@asynccontextmanager
async def lifespan(app: FastAPI):
    db_mode = repo.connect()
    auth_mode = init_auth()
    history = repo.get_history_for_ml()
    ml_engine.train(extra_history=history)
    logger.info(
        "QueueLess API started (db=%s, auth=%s, ml_ready=%s, mae=%.1fm)",
        db_mode,
        auth_mode,
        ml_engine.ready,
        ml_engine.mae_mins,
    )
    yield


app = FastAPI(
    title="QueueLess AI Backend",
    version="1.1.0",
    description="FastAPI + WebSocket + scikit-learn + Supabase Auth & Postgres backend for QueueLess.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _build_analytics() -> AnalyticsResponse:
    tokens = repo.get_tokens()
    metrics = ml_engine.get_metrics(tokens)
    forecast = ml_engine.get_peak_hour_forecast()
    return AnalyticsResponse(**metrics, peakHourForecast=forecast)


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "dbMode": repo.mode,
        "authMode": get_auth_mode(),
        "mlReady": ml_engine.ready,
        "activeSockets": len(ws_manager.active),
    }


@app.get("/api/auth/me")
async def auth_me(user: dict = Depends(verify_optional_user)):
    return {"user": user, "authMode": get_auth_mode()}


@app.get("/api/bootstrap", response_model=BootstrapResponse)
async def bootstrap():
    return BootstrapResponse(
        centres=repo.get_centres(),
        tokens=repo.get_tokens(),
        smsLog=repo.get_sms_log(),
        analytics=_build_analytics(),
        dbMode=repo.mode,
        authMode=get_auth_mode(),
    )


@app.get("/api/centres")
async def list_centres():
    return {"centres": repo.get_centres()}


@app.post("/api/predict", response_model=PredictionResponse)
async def predict(req: PredictRequest):
    centre = repo.get_centre(req.centreId)
    if not centre:
        raise HTTPException(status_code=404, detail="Service centre not found")
    pred = ml_engine.predict_wait_and_counter(
        centre, priority=req.priority, hour=req.hour
    )
    return PredictionResponse(**pred)


@app.get("/api/tokens")
async def list_tokens():
    return {"tokens": repo.get_tokens()}


@app.get("/api/tokens/verify/{token_number}")
async def verify_token(
    token_number: str,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    found = repo.verify_token(token_number)
    if not found:
        raise HTTPException(status_code=404, detail="Token not found")
    return {"token": found}


@app.post("/api/tokens")
async def book_token(req: BookTokenRequest, user: dict = Depends(verify_optional_user)):
    try:
        result = repo.book_token(
            centre_id=req.centreId,
            department_id=req.departmentId,
            visitor_name=req.visitorName or user.get("name", "Citizen Visitor"),
            priority=req.priority,
            is_walk_in=req.isWalkIn,
            user_uid=user.get("uid"),
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    await ws_manager.broadcast(
        "token_booked",
        {
            "token": result["token"],
            "sms": result["sms"],
            "centres": result["centres"],
        },
    )
    return result


@app.post("/api/tokens/{token_id}/cancel")
async def cancel_token(token_id: str, user: dict = Depends(verify_optional_user)):
    if get_auth_mode() == "supabase" and user.get("role") not in ("admin", "super_admin"):
        target = next((tk for tk in repo.get_tokens() if tk["id"] == token_id), None)
        if not target:
            raise HTTPException(status_code=404, detail="Token not found")
        if target.get("userUid") and target["userUid"] != user.get("uid"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only cancel your own token",
            )

    result = repo.cancel_token(token_id)
    if not result:
        raise HTTPException(status_code=404, detail="Token not found")

    await ws_manager.broadcast("token_cancelled", result)
    return result


@app.post("/api/centres/{centre_id}/counters/{counter_id}/advance")
async def advance_counter(
    centre_id: str,
    counter_id: str,
    req: AdvanceCounterRequest,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    try:
        result = repo.advance_counter(centre_id, counter_id, outcome=req.outcome)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    await ws_manager.broadcast("counter_advanced", result)
    return result


@app.post("/api/centres/{centre_id}/counters/{counter_id}/toggle")
async def toggle_counter(
    centre_id: str,
    counter_id: str,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    try:
        result = repo.toggle_counter_status(centre_id, counter_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    await ws_manager.broadcast("counter_toggled", result)
    return result


@app.get("/api/analytics", response_model=AnalyticsResponse)
async def analytics():
    return _build_analytics()


@app.websocket("/ws/queue")
async def queue_websocket(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        await websocket.send_json(
            {
                "type": "snapshot",
                "payload": {
                    "centres": repo.get_centres(),
                    "tokens": repo.get_tokens(),
                    "smsLog": repo.get_sms_log(),
                    "dbMode": repo.mode,
                    "authMode": get_auth_mode(),
                },
            }
        )
        while True:
            msg = await websocket.receive_text()
            if msg == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception:
        ws_manager.disconnect(websocket)
