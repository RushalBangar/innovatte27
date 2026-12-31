import json
import logging
from typing import Any

from fastapi import WebSocket

logger = logging.getLogger("queueless.ws")


class ConnectionManager:
    def __init__(self):
        self.active: list[WebSocket] = []

    async def connect(self, websocket: WebSocket) -> None:
        await websocket.accept()
        if websocket not in self.active:
            self.active.append(websocket)
        logger.info("WebSocket connected (%d active)", len(self.active))

    def disconnect(self, websocket: WebSocket) -> None:
        if websocket in self.active:
            self.active.remove(websocket)
            logger.info("WebSocket disconnected (%d active)", len(self.active))

    async def broadcast(self, event_type: str, payload: dict[str, Any]) -> None:
        if not self.active:
            return
        message = json.dumps({"type": event_type, "payload": payload}, default=str)
        stale: list[WebSocket] = []
        for ws in list(self.active):
            try:
                await ws.send_text(message)
            except Exception:
                stale.append(ws)
        for ws in stale:
            self.disconnect(ws)


ws_manager = ConnectionManager()
