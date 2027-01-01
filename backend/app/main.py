import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, WebSocket, WebSocketDisconnect, status
from fastapi.middleware.cors import CORSMiddleware

from .auth import (
    assert_centre_scope,
    get_auth_mode,
    init_auth,
    require_roles,
    verify_guest_or_user,
    verify_optional_user,
)
from .config import settings
from .db import repo
from .ml import ml_engine
from .schemas import (
    AdvanceCounterRequest,
    AnalyticsResponse,
    ApprovePriorityRequest,
    BookTokenRequest,
    BootstrapResponse,
    CreateCentreRequest,
    CreateCounterRequest,
    CreateDepartmentRequest,
    PredictionResponse,
    PredictRequest,
    RateTokenRequest,
    UpdateCentreRequest,
    UpdateDepartmentRequest,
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
    version="1.2.0",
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
async def bootstrap(user: dict = Depends(verify_guest_or_user)):
    is_operator = user.get("role") in ("admin", "super_admin")
    all_tokens = repo.get_tokens()
    # Protect citizen PII: guests receive queue positions without other visitors' SMS logs
    visible_sms = repo.get_sms_log() if is_operator else []
    if not is_operator:
        uid = user.get("uid")
        visible_tokens = [
            tk for tk in all_tokens
            if (uid and tk.get("userUid") == uid) or tk.get("status") in ("waiting", "serving")
        ]
    else:
        visible_tokens = all_tokens

    return BootstrapResponse(
        centres=repo.get_centres(),
        tokens=visible_tokens,
        smsLog=visible_sms,
        analytics=_build_analytics(),
        dbMode=repo.mode,
        authMode=get_auth_mode(),
    )


@app.get("/api/centres")
async def list_centres():
    return {"centres": repo.get_centres()}


@app.post("/api/centres")
async def create_centre(
    req: CreateCentreRequest,
    user: dict = Depends(require_roles("super_admin")),
):
    result = repo.create_centre(
        name=req.name,
        category=req.category,
        address=req.address,
        avg_service_mins=req.avgServiceMins,
        department_name=req.departmentName,
        prefix=req.prefix,
    )
    await ws_manager.broadcast("centres_updated", {"centres": result["centres"]})
    return result


@app.patch("/api/centres/{centre_id}")
async def update_centre(
    centre_id: str,
    req: UpdateCentreRequest,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    assert_centre_scope(user, centre_id)
    updates = req.model_dump(exclude_none=True)
    # Only super_admin can toggle active visibility or rename category
    if user.get("role") != "super_admin":
        updates.pop("active", None)
        updates.pop("category", None)
    result = repo.update_centre(centre_id, updates)
    if not result:
        raise HTTPException(status_code=404, detail="Service centre not found")
    await ws_manager.broadcast("centres_updated", {"centres": result["centres"]})
    return result


@app.delete("/api/centres/{centre_id}")
async def delete_centre(
    centre_id: str,
    user: dict = Depends(require_roles("super_admin")),
):
    result = repo.delete_centre(centre_id)
    if not result:
        raise HTTPException(status_code=404, detail="Service centre not found")
    await ws_manager.broadcast("centres_updated", {"centres": result["centres"]})
    return result


@app.post("/api/centres/{centre_id}/departments")
async def add_department(
    centre_id: str,
    req: CreateDepartmentRequest,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    assert_centre_scope(user, centre_id)
    result = repo.add_department(centre_id, req.name, req.prefix, req.avgMins)
    if not result:
        raise HTTPException(status_code=404, detail="Service centre not found")
    await ws_manager.broadcast("centres_updated", {"centres": result["centres"]})
    return result


@app.patch("/api/centres/{centre_id}/departments/{dept_id}")
async def update_department(
    centre_id: str,
    dept_id: str,
    req: UpdateDepartmentRequest,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    assert_centre_scope(user, centre_id)
    result = repo.update_department(centre_id, dept_id, req.model_dump(exclude_none=True))
    if not result:
        raise HTTPException(status_code=404, detail="Department not found")
    await ws_manager.broadcast("centres_updated", {"centres": result["centres"]})
    return result


@app.delete("/api/centres/{centre_id}/departments/{dept_id}")
async def delete_department(
    centre_id: str,
    dept_id: str,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    assert_centre_scope(user, centre_id)
    result = repo.delete_department(centre_id, dept_id)
    if not result:
        raise HTTPException(status_code=400, detail="Cannot delete the last department")
    await ws_manager.broadcast("centres_updated", {"centres": result["centres"]})
    return result


@app.post("/api/centres/{centre_id}/counters")
async def add_counter(
    centre_id: str,
    req: CreateCounterRequest,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    assert_centre_scope(user, centre_id)
    result = repo.add_counter(centre_id, req.name)
    if not result:
        raise HTTPException(status_code=404, detail="Service centre not found")
    await ws_manager.broadcast("centres_updated", {"centres": result["centres"]})
    return result


@app.delete("/api/centres/{centre_id}/counters/{counter_id}")
async def delete_counter(
    centre_id: str,
    counter_id: str,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    assert_centre_scope(user, centre_id)
    result = repo.delete_counter(centre_id, counter_id)
    if not result:
        raise HTTPException(status_code=400, detail="Cannot delete the last counter")
    await ws_manager.broadcast("centres_updated", {"centres": result["centres"]})
    return result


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
async def list_tokens(user: dict = Depends(require_roles("admin", "super_admin"))):
    tokens = repo.get_tokens()
    if user.get("role") == "admin" and user.get("assignedCentreId"):
        tokens = [tk for tk in tokens if tk["centreId"] == user["assignedCentreId"]]
    return {"tokens": tokens}


@app.get("/api/tokens/verify/{token_number}")
async def verify_token(
    token_number: str,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    found = repo.verify_token(token_number)
    if not found:
        raise HTTPException(status_code=404, detail="Token not found")
    assert_centre_scope(user, found["centreId"])
    return {"token": found}


@app.post("/api/tokens")
async def book_token(req: BookTokenRequest, user: dict = Depends(verify_guest_or_user)):
    """Zero-login friendly for emergency & citizen token booking."""
    try:
        result = repo.book_token(
            centre_id=req.centreId,
            department_id=req.departmentId,
            visitor_name=(req.visitorName or user.get("name") or "Guest Citizen").strip(),
            priority=req.priority,
            is_walk_in=req.isWalkIn,
            user_uid=user.get("uid"),
        )
    except ValueError as exc:
        msg = str(exc)
        code = 409 if "unavailable" in msg.lower() else 404
        raise HTTPException(status_code=code, detail=msg)

    await ws_manager.broadcast(
        "token_booked",
        {
            "token": result["token"],
            "centres": result["centres"],
        },
    )
    return result


@app.post("/api/tokens/{token_id}/cancel")
async def cancel_token(token_id: str, user: dict = Depends(verify_guest_or_user)):
    target = next((tk for tk in repo.get_tokens() if tk["id"] == token_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Token not found")

    # Authenticated non-guest tokens can only be cancelled by their owner or scoped admin/super_admin
    if target.get("userUid") and user.get("role") not in ("admin", "super_admin"):
        if target["userUid"] != user.get("uid"):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only cancel your own token",
            )
    elif user.get("role") == "admin":
        assert_centre_scope(user, target["centreId"])

    result = repo.cancel_token(token_id)
    if not result:
        raise HTTPException(status_code=404, detail="Token not found")

    await ws_manager.broadcast("token_cancelled", result)
    return result


@app.post("/api/tokens/{token_id}/rate")
async def rate_token(
    token_id: str,
    req: RateTokenRequest,
    user: dict = Depends(verify_guest_or_user),
):
    result = repo.rate_token(token_id, req.rating)
    if not result:
        raise HTTPException(status_code=404, detail="Token not found")
    return result


@app.post("/api/tokens/{token_id}/check-in")
async def check_in_token(
    token_id: str,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    target = next((tk for tk in repo.get_tokens() if tk["id"] == token_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Token not found")
    assert_centre_scope(user, target["centreId"])
    result = repo.check_in_token(token_id)
    if not result:
        raise HTTPException(status_code=404, detail="Token not found")
    await ws_manager.broadcast("tokens_updated", result)
    return result


@app.post("/api/tokens/{token_id}/priority")
async def set_token_priority(
    token_id: str,
    req: ApprovePriorityRequest,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    target = next((tk for tk in repo.get_tokens() if tk["id"] == token_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Token not found")
    assert_centre_scope(user, target["centreId"])
    result = repo.set_token_priority(token_id, req.approved)
    if not result:
        raise HTTPException(status_code=404, detail="Token not found")
    await ws_manager.broadcast("tokens_updated", result)
    return result


@app.post("/api/tokens/{token_id}/requeue")
async def requeue_token(
    token_id: str,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    target = next((tk for tk in repo.get_tokens() if tk["id"] == token_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Token not found")
    assert_centre_scope(user, target["centreId"])
    result = repo.requeue_token(token_id)
    if not result:
        raise HTTPException(status_code=404, detail="Token not found")
    await ws_manager.broadcast("tokens_updated", result)
    return result


@app.post("/api/centres/{centre_id}/counters/{counter_id}/advance")
async def advance_counter(
    centre_id: str,
    counter_id: str,
    req: AdvanceCounterRequest,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    assert_centre_scope(user, centre_id)
    try:
        result = repo.advance_counter(centre_id, counter_id, outcome=req.outcome)
    except ValueError as exc:
        msg = str(exc)
        code = 409 if "unavailable" in msg.lower() else 404
        raise HTTPException(status_code=code, detail=msg)

    await ws_manager.broadcast("counter_advanced", result)
    return result


@app.post("/api/centres/{centre_id}/counters/{counter_id}/toggle")
async def toggle_counter(
    centre_id: str,
    counter_id: str,
    user: dict = Depends(require_roles("admin", "super_admin")),
):
    assert_centre_scope(user, centre_id)
    try:
        result = repo.toggle_counter_status(centre_id, counter_id)
    except ValueError as exc:
        msg = str(exc)
        code = 409 if "unavailable" in msg.lower() else 404
        raise HTTPException(status_code=code, detail=msg)

    await ws_manager.broadcast("counter_toggled", result)
    return result


@app.get("/api/analytics", response_model=AnalyticsResponse)
async def analytics():
    return _build_analytics()


@app.websocket("/ws/queue")
async def queue_websocket(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        centres_data, tokens_data = await asyncio.gather(
            asyncio.to_thread(repo.get_centres),
            asyncio.to_thread(repo.get_tokens),
        )
        await websocket.send_json(
            {
                "type": "snapshot",
                "payload": {
                    "centres": centres_data,
                    "tokens": tokens_data,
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
