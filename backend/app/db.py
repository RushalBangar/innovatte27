import logging
import random
import time
from datetime import datetime
from typing import Any, Optional

from .config import settings
from .ml import ml_engine
from .seed import clone_seed

logger = logging.getLogger("queueless.db")

PRIORITY_WEIGHT = {"emergency": 3, "elderly": 2, "pwd": 2, "standard": 1}


class QueueRepository:
    """
    Data access layer backed by Supabase Postgres when configured,
    with seamless in-memory fallback for local testing without keys.
    """

    def __init__(self):
        self.client = None
        self.mode = "memory"
        self.centres, self.tokens, self.sms_log = clone_seed()

    def connect(self) -> str:
        if not settings.has_supabase:
            logger.info("Supabase env vars not set; using seeded in-memory store.")
            self.mode = "memory"
            return self.mode

        try:
            from supabase import create_client

            self.client = create_client(settings.SUPABASE_URL, settings.supabase_key)
            # Probe connectivity
            resp = self.client.table("service_centres").select("id").limit(1).execute()
            if resp.data is not None:
                self.mode = "supabase"
                logger.info("Connected to Supabase database successfully.")
            else:
                raise RuntimeError("Unexpected empty response from Supabase")
        except Exception as exc:
            logger.warning(
                "Could not connect to Supabase (%s); falling back to in-memory store.", exc
            )
            self.client = None
            self.mode = "memory"

        return self.mode

    def _now_time_str(self) -> str:
        return datetime.now().strftime("%I:%M %p")

    def get_history_for_ml(self) -> list[dict[str, Any]]:
        if self.mode != "supabase" or not self.client:
            return []
        try:
            res = self.client.table("queue_history").select("*").limit(500).execute()
            return res.data or []
        except Exception as exc:
            logger.warning("Failed to fetch queue_history for ML: %s", exc)
            return []

    def get_centres(self) -> list[dict[str, Any]]:
        if self.mode != "supabase" or not self.client:
            return self.centres

        try:
            centres_rows = self.client.table("service_centres").select("*").execute().data or []
            dept_rows = self.client.table("departments").select("*").execute().data or []
            counter_rows = self.client.table("counters").select("*").execute().data or []

            dept_by_centre: dict[str, list[dict[str, Any]]] = {}
            for d in dept_rows:
                dept_by_centre.setdefault(d["centre_id"], []).append(
                    {
                        "id": d["id"],
                        "name": d["name"],
                        "prefix": d["prefix"],
                        "avgMins": float(d["avg_mins"]),
                    }
                )

            counter_by_centre: dict[str, list[dict[str, Any]]] = {}
            for cnt in counter_rows:
                counter_by_centre.setdefault(cnt["centre_id"], []).append(
                    {
                        "id": cnt["id"],
                        "name": cnt["name"],
                        "status": cnt["status"],
                        "currentToken": cnt["current_token"],
                        "queueCount": int(cnt["queue_count"]),
                        "avgMins": float(cnt["avg_mins"]),
                    }
                )

            result = []
            for c in centres_rows:
                cid = c["id"]
                result.append(
                    {
                        "id": cid,
                        "name": c["name"],
                        "category": c["category"],
                        "address": c["address"],
                        "distanceKm": float(c["distance_km"]),
                        "lat": float(c["lat"]),
                        "lng": float(c["lng"]),
                        "crowdLevel": c["crowd_level"],
                        "avgServiceMins": float(c["avg_service_mins"]),
                        "departments": dept_by_centre.get(cid, []),
                        "counters": sorted(
                            counter_by_centre.get(cid, []), key=lambda x: x["id"]
                        ),
                    }
                )
            return result or self.centres
        except Exception as exc:
            logger.warning("Supabase get_centres failed (%s); using memory.", exc)
            return self.centres

    def get_centre(self, centre_id: str) -> Optional[dict[str, Any]]:
        for c in self.get_centres():
            if c["id"] == centre_id:
                return c
        return None

    def get_tokens(self) -> list[dict[str, Any]]:
        if self.mode != "supabase" or not self.client:
            return self.tokens

        try:
            rows = (
                self.client.table("queue_tokens")
                .select("*")
                .order("created_at", desc=False)
                .execute()
                .data
                or []
            )
            return [
                {
                    "id": r["id"],
                    "tokenNumber": r["token_number"],
                    "centreId": r["centre_id"],
                    "centreName": r["centre_name"],
                    "department": r["department"],
                    "counterId": r["counter_id"],
                    "visitorName": r["visitor_name"],
                    "priority": r["priority"],
                    "status": r["status"],
                    "noShowRisk": float(r["no_show_risk"]),
                    "bookedAt": r["booked_at"],
                    "peopleAhead": r.get("people_ahead"),
                    "estMinWait": r.get("est_min_wait"),
                    "estMaxWait": r.get("est_max_wait"),
                    "confidence": r.get("confidence"),
                    "isWalkIn": bool(r.get("is_walk_in", False)),
                    "userUid": r.get("user_uid"),
                }
                for r in rows
            ]
        except Exception as exc:
            logger.warning("Supabase get_tokens failed (%s); using memory.", exc)
            return self.tokens

    def get_sms_log(self) -> list[dict[str, Any]]:
        if self.mode != "supabase" or not self.client:
            return self.sms_log

        try:
            rows = (
                self.client.table("sms_logs")
                .select("*")
                .order("created_at", desc=True)
                .limit(30)
                .execute()
                .data
                or []
            )
            return [
                {
                    "id": r["id"],
                    "time": r["time_str"],
                    "to": r["recipient"],
                    "message": r["message"],
                }
                for r in rows
            ]
        except Exception as exc:
            logger.warning("Supabase get_sms_log failed (%s); using memory.", exc)
            return self.sms_log

    def book_token(
        self,
        centre_id: str,
        department_id: str,
        visitor_name: str,
        priority: str = "standard",
        is_walk_in: bool = False,
        user_uid: Optional[str] = None,
    ) -> dict[str, Any]:
        centres = self.get_centres()
        centre = next((c for c in centres if c["id"] == centre_id), None)
        if not centre:
            raise ValueError(f"Service centre '{centre_id}' not found")

        dept = next(
            (d for d in centre["departments"] if d["id"] == department_id),
            centre["departments"][0],
        )

        ai = ml_engine.predict_wait_and_counter(
            centre, priority=priority, is_walk_in=is_walk_in
        )
        assigned = ai["recommendedCounter"]

        all_tokens = self.get_tokens()
        centre_count = sum(1 for tk in all_tokens if tk["centreId"] == centre_id)
        next_seq = 20 + centre_count + random.randint(1, 3)
        token_number = f"{dept['prefix']}-{next_seq:03d}"

        now_ms = int(time.time() * 1000)
        booked_at = self._now_time_str()
        new_token = {
            "id": f"t-{now_ms}",
            "tokenNumber": token_number,
            "centreId": centre["id"],
            "centreName": centre["name"],
            "department": dept["name"],
            "counterId": assigned["id"],
            "visitorName": visitor_name or "Citizen Visitor",
            "priority": priority,
            "status": "waiting",
            "noShowRisk": ai["noShowRisk"],
            "bookedAt": booked_at,
            "peopleAhead": ai["peopleAhead"],
            "estMinWait": ai["minWait"],
            "estMaxWait": ai["maxWait"],
            "confidence": ai["confidence"],
            "isWalkIn": is_walk_in,
            "userUid": user_uid,
        }

        sms_entry = {
            "id": f"sms-{now_ms}",
            "time": booked_at,
            "to": new_token["visitorName"],
            "message": (
                f"QueueLess: Token {token_number} booked at {centre['name']} "
                f"({assigned['id']}). AI Est: {ai['minWait']}-{ai['maxWait']} mins."
            ),
        }

        if self.mode == "supabase" and self.client:
            self.client.table("queue_tokens").insert(
                {
                    "id": new_token["id"],
                    "token_number": new_token["tokenNumber"],
                    "centre_id": new_token["centreId"],
                    "centre_name": new_token["centreName"],
                    "department": new_token["department"],
                    "counter_id": new_token["counterId"],
                    "visitor_name": new_token["visitorName"],
                    "priority": new_token["priority"],
                    "status": new_token["status"],
                    "no_show_risk": new_token["noShowRisk"],
                    "booked_at": new_token["bookedAt"],
                    "people_ahead": new_token["peopleAhead"],
                    "est_min_wait": new_token["estMinWait"],
                    "est_max_wait": new_token["estMaxWait"],
                    "confidence": new_token["confidence"],
                    "is_walk_in": new_token["isWalkIn"],
                    "user_uid": new_token["userUid"],
                }
            ).execute()
            self.client.table("counters").update(
                {"queue_count": int(assigned["queueCount"]) + 1}
            ).eq("id", assigned["id"]).eq("centre_id", centre_id).execute()
            self.client.table("sms_logs").insert(
                {
                    "id": sms_entry["id"],
                    "time_str": sms_entry["time"],
                    "recipient": sms_entry["to"],
                    "message": sms_entry["message"],
                }
            ).execute()
        else:
            self.tokens.append(new_token)
            for c in self.centres:
                if c["id"] == centre_id:
                    for cnt in c["counters"]:
                        if cnt["id"] == assigned["id"]:
                            cnt["queueCount"] += 1
            self.sms_log.insert(0, sms_entry)

        return {"token": new_token, "sms": sms_entry, "centres": self.get_centres()}

    def cancel_token(self, token_id: str) -> Optional[dict[str, Any]]:
        tokens = self.get_tokens()
        target = next((tk for tk in tokens if tk["id"] == token_id), None)
        if not target:
            return None

        if self.mode == "supabase" and self.client:
            self.client.table("queue_tokens").update({"status": "cancelled"}).eq(
                "id", token_id
            ).execute()
            cnt_resp = (
                self.client.table("counters")
                .select("queue_count")
                .eq("id", target["counterId"])
                .eq("centre_id", target["centreId"])
                .limit(1)
                .execute()
            )
            if cnt_resp.data:
                new_q = max(0, int(cnt_resp.data[0]["queue_count"]) - 1)
                self.client.table("counters").update({"queue_count": new_q}).eq(
                    "id", target["counterId"]
                ).eq("centre_id", target["centreId"]).execute()
        else:
            for tk in self.tokens:
                if tk["id"] == token_id:
                    tk["status"] = "cancelled"
            for c in self.centres:
                if c["id"] == target["centreId"]:
                    for cnt in c["counters"]:
                        if cnt["id"] == target["counterId"]:
                            cnt["queueCount"] = max(0, cnt["queueCount"] - 1)

        target["status"] = "cancelled"
        return {"token": target, "centres": self.get_centres(), "tokens": self.get_tokens()}

    def advance_counter(
        self, centre_id: str, counter_id: str, outcome: str = "completed"
    ) -> dict[str, Any]:
        tokens = self.get_tokens()
        waiting = sorted(
            [tk for tk in tokens if tk["centreId"] == centre_id and tk["status"] == "waiting"],
            key=lambda tk: PRIORITY_WEIGHT.get(tk.get("priority", "standard"), 1),
            reverse=True,
        )
        next_token = next((tk for tk in waiting if tk["counterId"] == counter_id), None)
        if not next_token and waiting:
            next_token = waiting[0]

        centre = self.get_centre(centre_id)
        if not centre:
            raise ValueError(f"Service centre '{centre_id}' not found")
        counter = next((cnt for cnt in centre["counters"] if cnt["id"] == counter_id), None)
        if not counter:
            raise ValueError(f"Counter '{counter_id}' not found")

        new_current = next_token["tokenNumber"] if next_token else counter["currentToken"]
        new_queue_count = max(0, int(counter["queueCount"]) - 1)
        next_status = "no-show" if outcome == "no-show" else "serving"

        if self.mode == "supabase" and self.client:
            self.client.table("counters").update(
                {"current_token": new_current, "queue_count": new_queue_count}
            ).eq("id", counter_id).eq("centre_id", centre_id).execute()

            if next_token:
                self.client.table("queue_tokens").update({"status": next_status}).eq(
                    "id", next_token["id"]
                ).execute()
                # Log outcome for future ML retraining
                self.client.table("queue_history").insert(
                    {
                        "centre_id": centre_id,
                        "category": centre["category"],
                        "priority": next_token["priority"],
                        "queue_count": int(counter["queueCount"]),
                        "avg_service_mins": float(counter["avgMins"]),
                        "open_counters": sum(
                            1 for c in centre["counters"] if c["status"] == "open"
                        ),
                        "hour": max(8, min(17, datetime.now().hour)),
                        "actual_wait_mins": float(
                            next_token.get("estMinWait") or counter["avgMins"]
                        ),
                        "was_no_show": outcome == "no-show",
                    }
                ).execute()

            for tk in waiting:
                if next_token and tk["id"] == next_token["id"]:
                    continue
                new_ahead = max(0, int(tk.get("peopleAhead") or 3) - 1)
                self.client.table("queue_tokens").update(
                    {
                        "people_ahead": new_ahead,
                        "est_min_wait": max(1, int(round(new_ahead * 4))),
                        "est_max_wait": max(3, int(round(new_ahead * 5.2))),
                    }
                ).eq("id", tk["id"]).execute()
        else:
            for c in self.centres:
                if c["id"] == centre_id:
                    for cnt in c["counters"]:
                        if cnt["id"] == counter_id:
                            cnt["currentToken"] = new_current
                            cnt["queueCount"] = new_queue_count
            if next_token:
                for tk in self.tokens:
                    if tk["id"] == next_token["id"]:
                        tk["status"] = next_status
                    elif tk["status"] == "waiting" and tk["centreId"] == centre_id:
                        new_ahead = max(0, int(tk.get("peopleAhead") or 3) - 1)
                        tk["peopleAhead"] = new_ahead
                        tk["estMinWait"] = max(1, int(round(new_ahead * 4)))
                        tk["estMaxWait"] = max(3, int(round(new_ahead * 5.2)))

        if next_token:
            next_token["status"] = next_status

        return {
            "nextToken": next_token,
            "outcome": outcome,
            "centreId": centre_id,
            "counterId": counter_id,
            "centres": self.get_centres(),
            "tokens": self.get_tokens(),
        }

    def toggle_counter_status(self, centre_id: str, counter_id: str) -> dict[str, Any]:
        centre = self.get_centre(centre_id)
        if not centre:
            raise ValueError(f"Service centre '{centre_id}' not found")
        counter = next((cnt for cnt in centre["counters"] if cnt["id"] == counter_id), None)
        if not counter:
            raise ValueError(f"Counter '{counter_id}' not found")

        new_status = "paused" if counter["status"] == "open" else "open"

        if self.mode == "supabase" and self.client:
            self.client.table("counters").update({"status": new_status}).eq(
                "id", counter_id
            ).eq("centre_id", centre_id).execute()
        else:
            for c in self.centres:
                if c["id"] == centre_id:
                    for cnt in c["counters"]:
                        if cnt["id"] == counter_id:
                            cnt["status"] = new_status

        return {
            "centreId": centre_id,
            "counterId": counter_id,
            "status": new_status,
            "centres": self.get_centres(),
        }

    def verify_token(self, token_number: str) -> Optional[dict[str, Any]]:
        code = token_number.strip().upper()
        for tk in self.get_tokens():
            if tk["tokenNumber"].upper() == code:
                return tk
        return None


repo = QueueRepository()
