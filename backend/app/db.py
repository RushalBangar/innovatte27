import logging
import re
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
                        "available": d.get("available", True) is not False,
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
                        "active": bool(c.get("active", True)),
                        "walkInQuotaPct": int(c.get("walk_in_quota_pct", 70)),
                        "crowdEmergency": bool(c.get("crowd_emergency", False)),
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
                    "checkedIn": bool(r.get("checked_in", bool(r.get("is_walk_in", False)))),
                    "priorityStatus": r.get("priority_status") or ("pending" if r.get("priority") != "standard" else "none"),
                    "checkInBeforeAhead": int(r.get("check_in_before_ahead", 10)),
                    "missedCount": int(r.get("missed_count", 0)),
                    "userUid": r.get("user_uid"),
                    "servedAt": r.get("served_at"),
                    "rating": r.get("rating"),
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
        if dept.get("available", True) is False:
            raise ValueError(
                f"'{dept['name']}' is currently unavailable. Please choose another available doctor or service."
            )

        ai = ml_engine.predict_wait_and_counter(
            centre, priority=priority, is_walk_in=is_walk_in
        )
        assigned = ai["recommendedCounter"]

        all_tokens = self.get_tokens()
        prefix = dept["prefix"].upper()
        max_seq = 0
        for tk in all_tokens:
            if tk["centreId"] == centre_id and tk["tokenNumber"].upper().startswith(f"{prefix}-"):
                m = re.search(r"-(\d+)$", tk["tokenNumber"])
                if m:
                    max_seq = max(max_seq, int(m.group(1)))
        next_seq = max(1, max_seq + 1)
        token_number = f"{prefix}-{next_seq:03d}"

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
            "priorityStatus": "pending" if priority != "standard" else "none",
            "checkedIn": bool(is_walk_in),
            "checkInBeforeAhead": 10,
            "missedCount": 0,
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
                    "priority_status": new_token["priorityStatus"],
                    "checked_in": new_token["checkedIn"],
                    "check_in_before_ahead": new_token["checkInBeforeAhead"],
                    "missed_count": new_token["missedCount"],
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
        # Prevent double-decrementing queue_count if already cancelled/serving/completed
        if target["status"] != "waiting":
            return {"token": target, "centres": self.get_centres(), "tokens": tokens}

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

        new_current = next_token["tokenNumber"] if next_token else "0"
        new_queue_count = max(0, int(counter["queueCount"]) - 1) if next_token else 0
        next_status = "no-show" if outcome == "no-show" else "serving"
        served_at_ms = int(time.time() * 1000) if next_status == "serving" else None

        # Recompute ML wait estimates with updated queue depth
        updated_centre = dict(centre)
        updated_centre["counters"] = [
            {**cnt, "queueCount": new_queue_count} if cnt["id"] == counter_id else cnt
            for cnt in centre["counters"]
        ]
        recalc = ml_engine.predict_wait_and_counter(updated_centre, priority="standard")
        avg_per_person = max(2.0, float(recalc.get("midWait", 5)) / max(1, int(recalc.get("peopleAhead", 1))))

        if self.mode == "supabase" and self.client:
            # Mark any previously serving token at this counter as completed
            for prev_tk in tokens:
                if (
                    prev_tk["centreId"] == centre_id
                    and prev_tk["counterId"] == counter_id
                    and prev_tk["status"] == "serving"
                    and (not next_token or prev_tk["id"] != next_token["id"])
                ):
                    self.client.table("queue_tokens").update({"status": "completed"}).eq(
                        "id", prev_tk["id"]
                    ).execute()

            self.client.table("counters").update(
                {"current_token": new_current, "queue_count": new_queue_count}
            ).eq("id", counter_id).eq("centre_id", centre_id).execute()

            if next_token:
                update_payload = {"status": next_status}
                if served_at_ms:
                    update_payload["served_at"] = served_at_ms
                self.client.table("queue_tokens").update(update_payload).eq(
                    "id", next_token["id"]
                ).execute()

                # Compute real elapsed wait minutes (from token id epoch ms if available)
                real_wait_mins = float(counter["avgMins"])
                tok_id = str(next_token.get("id", ""))
                if tok_id.startswith("t-") and tok_id[2:].isdigit():
                    elapsed = (time.time() * 1000 - int(tok_id[2:])) / 60000.0
                    if 0.2 <= elapsed <= 240.0:
                        real_wait_mins = round(elapsed, 1)

                # Log real outcome for future ML retraining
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
                        "actual_wait_mins": real_wait_mins,
                        "was_no_show": outcome == "no-show",
                    }
                ).execute()

            for tk in waiting:
                if next_token and tk["id"] == next_token["id"]:
                    continue
                if tk["counterId"] != counter_id:
                    continue
                new_ahead = max(0, int(tk.get("peopleAhead") or 3) - 1)
                self.client.table("queue_tokens").update(
                    {
                        "people_ahead": new_ahead,
                        "est_min_wait": max(1, int(round(new_ahead * avg_per_person * 0.85))),
                        "est_max_wait": max(3, int(round(new_ahead * avg_per_person * 1.18))),
                    }
                ).eq("id", tk["id"]).execute()
        else:
            for c in self.centres:
                if c["id"] == centre_id:
                    for cnt in c["counters"]:
                        if cnt["id"] == counter_id:
                            cnt["currentToken"] = new_current
                            cnt["queueCount"] = new_queue_count
            for tk in self.tokens:
                if (
                    tk["centreId"] == centre_id
                    and tk["counterId"] == counter_id
                    and tk["status"] == "serving"
                    and (not next_token or tk["id"] != next_token["id"])
                ):
                    tk["status"] = "completed"
            if next_token:
                for tk in self.tokens:
                    if tk["id"] == next_token["id"]:
                        tk["status"] = next_status
                        if served_at_ms:
                            tk["servedAt"] = served_at_ms
                    elif tk["status"] == "waiting" and tk["centreId"] == centre_id and tk["counterId"] == counter_id:
                        new_ahead = max(0, int(tk.get("peopleAhead") or 3) - 1)
                        tk["peopleAhead"] = new_ahead
                        tk["estMinWait"] = max(1, int(round(new_ahead * avg_per_person * 0.85)))
                        tk["estMaxWait"] = max(3, int(round(new_ahead * avg_per_person * 1.18)))

        if next_token:
            next_token["status"] = next_status
            if served_at_ms:
                next_token["servedAt"] = served_at_ms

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

    def rate_token(self, token_id: str, rating: int) -> Optional[dict[str, Any]]:
        if self.mode == "supabase" and self.client:
            try:
                res = (
                    self.client.table("queue_tokens")
                    .update({"rating": rating})
                    .eq("id", token_id)
                    .execute()
                )
                if res.data:
                    return {"token": {"id": token_id, "rating": rating}}
            except Exception as exc:
                logger.warning("Supabase rate_token failed (%s).", exc)
        for tk in self.tokens:
            if tk["id"] == token_id:
                tk["rating"] = rating
                return {"token": tk}
        return {"token": {"id": token_id, "rating": rating}}

    def check_in_token(self, token_id: str) -> Optional[dict[str, Any]]:
        if self.mode == "supabase" and self.client:
            self.client.table("queue_tokens").update({"checked_in": True}).eq("id", token_id).execute()
            return {"tokens": self.get_tokens(), "centres": self.get_centres()}
        for tk in self.tokens:
            if tk["id"] == token_id:
                tk["checkedIn"] = True
                return {"tokens": self.get_tokens(), "centres": self.get_centres()}
        return None

    def set_token_priority(self, token_id: str, approved: bool) -> Optional[dict[str, Any]]:
        tokens = self.get_tokens()
        target = next((tk for tk in tokens if tk["id"] == token_id), None)
        if not target:
            return None
        new_priority_status = "approved" if approved else "none"
        new_priority = target["priority"] if approved else "standard"
        if self.mode == "supabase" and self.client:
            self.client.table("queue_tokens").update(
                {"priority_status": new_priority_status, "priority": new_priority}
            ).eq("id", token_id).execute()
            return {"tokens": self.get_tokens(), "centres": self.get_centres()}
        for tk in self.tokens:
            if tk["id"] == token_id:
                tk["priorityStatus"] = new_priority_status
                tk["priority"] = new_priority
                return {"tokens": self.get_tokens(), "centres": self.get_centres()}
        return None

    def requeue_token(self, token_id: str) -> Optional[dict[str, Any]]:
        tokens = self.get_tokens()
        target = next((tk for tk in tokens if tk["id"] == token_id), None)
        if not target:
            return None
        was_waiting = target["status"] == "waiting"
        new_missed = int(target.get("missedCount", 0)) + 1
        if self.mode == "supabase" and self.client:
            self.client.table("queue_tokens").update(
                {
                    "status": "waiting",
                    "checked_in": True,
                    "people_ahead": 3,
                    "missed_count": new_missed,
                }
            ).eq("id", token_id).execute()
            if not was_waiting:
                cnt_resp = (
                    self.client.table("counters")
                    .select("queue_count")
                    .eq("id", target["counterId"])
                    .eq("centre_id", target["centreId"])
                    .limit(1)
                    .execute()
                )
                if cnt_resp.data:
                    self.client.table("counters").update(
                        {"queue_count": int(cnt_resp.data[0]["queue_count"]) + 1}
                    ).eq("id", target["counterId"]).eq("centre_id", target["centreId"]).execute()
            return {"tokens": self.get_tokens(), "centres": self.get_centres()}
        for tk in self.tokens:
            if tk["id"] == token_id:
                tk["status"] = "waiting"
                tk["checkedIn"] = True
                tk["peopleAhead"] = 3
                tk["missedCount"] = new_missed
                if not was_waiting:
                    for c in self.centres:
                        if c["id"] == tk["centreId"]:
                            for cnt in c["counters"]:
                                if cnt["id"] == tk["counterId"]:
                                    cnt["queueCount"] += 1
                return {"tokens": self.get_tokens(), "centres": self.get_centres()}
        return None

    def create_centre(
        self,
        name: str,
        category: str,
        address: str,
        avg_service_mins: float = 5,
        department_name: str = "General Service",
        prefix: str = "QL",
    ) -> dict[str, Any]:
        cid = f"{category}-{int(time.time() * 1000) % 100000}"
        clean_prefix = (prefix or category[:3]).upper()[:4]
        dept_id = f"{cid}-dept-1"
        cnt_id = f"{clean_prefix}-C1"
        new_centre = {
            "id": cid,
            "name": name.strip(),
            "category": category,
            "address": address.strip(),
            "distanceKm": 1.5,
            "lat": 18.524,
            "lng": 73.852,
            "crowdLevel": "Low",
            "avgServiceMins": float(avg_service_mins),
            "active": True,
            "departments": [
                {"id": dept_id, "name": department_name.strip(), "prefix": clean_prefix, "avgMins": float(avg_service_mins)}
            ],
            "counters": [
                {"id": cnt_id, "name": "Counter 1 (Main)", "status": "open", "currentToken": f"{clean_prefix}-001", "queueCount": 0, "avgMins": float(avg_service_mins)}
            ],
        }
        if self.mode == "supabase" and self.client:
            self.client.table("service_centres").insert(
                {
                    "id": cid,
                    "name": new_centre["name"],
                    "category": category,
                    "address": new_centre["address"],
                    "distance_km": 1.5,
                    "lat": 18.524,
                    "lng": 73.852,
                    "crowd_level": "Low",
                    "avg_service_mins": float(avg_service_mins),
                }
            ).execute()
            self.client.table("departments").insert(
                {"id": dept_id, "centre_id": cid, "name": department_name.strip(), "prefix": clean_prefix, "avg_mins": float(avg_service_mins)}
            ).execute()
            self.client.table("counters").insert(
                {"id": cnt_id, "centre_id": cid, "name": "Counter 1 (Main)", "status": "open", "current_token": f"{clean_prefix}-001", "queue_count": 0, "avg_mins": float(avg_service_mins)}
            ).execute()
        else:
            self.centres.insert(0, new_centre)
        return {"centre": new_centre, "centres": self.get_centres()}

    def update_centre(self, centre_id: str, updates: dict[str, Any]) -> Optional[dict[str, Any]]:
        if self.mode == "supabase" and self.client:
            db_updates = {}
            if "name" in updates:
                db_updates["name"] = updates["name"]
            if "category" in updates:
                db_updates["category"] = updates["category"]
            if "address" in updates:
                db_updates["address"] = updates["address"]
            if "crowdLevel" in updates:
                db_updates["crowd_level"] = updates["crowdLevel"]
            if "avgServiceMins" in updates:
                db_updates["avg_service_mins"] = float(updates["avgServiceMins"])
            if "walkInQuotaPct" in updates:
                db_updates["walk_in_quota_pct"] = int(updates["walkInQuotaPct"])
            if "crowdEmergency" in updates:
                db_updates["crowd_emergency"] = bool(updates["crowdEmergency"])
            if "active" in updates:
                db_updates["active"] = bool(updates["active"])
            if db_updates:
                self.client.table("service_centres").update(db_updates).eq("id", centre_id).execute()
        found = False
        for c in self.centres:
            if c["id"] == centre_id:
                c.update(updates)
                found = True
        if not found and self.mode != "supabase":
            return None
        return {"centres": self.get_centres()}

    def delete_centre(self, centre_id: str) -> Optional[dict[str, Any]]:
        if self.mode == "supabase" and self.client:
            self.client.table("service_centres").delete().eq("id", centre_id).execute()
            return {"centres": self.get_centres()}
        before = len(self.centres)
        self.centres = [c for c in self.centres if c["id"] != centre_id]
        if len(self.centres) == before:
            return None
        return {"centres": self.get_centres()}

    def add_department(self, centre_id: str, name: str, prefix: str, avg_mins: float) -> Optional[dict[str, Any]]:
        dept_id = f"dept-{int(time.time() * 1000)}"
        clean_prefix = (prefix or name[:3]).upper()[:4]
        new_dept = {"id": dept_id, "name": name.strip(), "prefix": clean_prefix, "avgMins": float(avg_mins), "available": True}
        if self.mode == "supabase" and self.client:
            self.client.table("departments").insert(
                {"id": dept_id, "centre_id": centre_id, "name": new_dept["name"], "prefix": clean_prefix, "avg_mins": float(avg_mins)}
            ).execute()
            return {"department": new_dept, "centres": self.get_centres()}
        for c in self.centres:
            if c["id"] == centre_id:
                c["departments"].append(new_dept)
                return {"department": new_dept, "centres": self.get_centres()}
        return None

    def update_department(self, centre_id: str, dept_id: str, updates: dict[str, Any]) -> Optional[dict[str, Any]]:
        if self.mode == "supabase" and self.client:
            db_updates = {}
            if "name" in updates:
                db_updates["name"] = updates["name"]
            if "avgMins" in updates:
                db_updates["avg_mins"] = float(updates["avgMins"])
            if "available" in updates:
                db_updates["available"] = bool(updates["available"])
            if db_updates:
                self.client.table("departments").update(db_updates).eq("id", dept_id).eq("centre_id", centre_id).execute()
            return {"centres": self.get_centres()}
        for c in self.centres:
            if c["id"] == centre_id:
                for d in c["departments"]:
                    if d["id"] == dept_id:
                        d.update(updates)
                        return {"centres": self.get_centres()}
        return None

    def delete_department(self, centre_id: str, dept_id: str) -> Optional[dict[str, Any]]:
        centre = self.get_centre(centre_id)
        if not centre or len(centre["departments"]) <= 1:
            return None
        if self.mode == "supabase" and self.client:
            self.client.table("departments").delete().eq("id", dept_id).eq("centre_id", centre_id).execute()
            return {"centres": self.get_centres()}
        for c in self.centres:
            if c["id"] == centre_id:
                c["departments"] = [d for d in c["departments"] if d["id"] != dept_id]
                return {"centres": self.get_centres()}
        return None

    def add_counter(self, centre_id: str, name: str) -> Optional[dict[str, Any]]:
        centre = self.get_centre(centre_id)
        if not centre:
            return None
        prefix = centre["departments"][0]["prefix"] if centre["departments"] else "QL"
        cnt_id = f"C{len(centre['counters']) + 1}-{int(time.time() * 1000) % 1000}"
        new_cnt = {
            "id": cnt_id,
            "name": name.strip(),
            "status": "open",
            "currentToken": f"{prefix}-001",
            "queueCount": 0,
            "avgMins": float(centre["avgServiceMins"]),
        }
        if self.mode == "supabase" and self.client:
            self.client.table("counters").insert(
                {
                    "id": cnt_id,
                    "centre_id": centre_id,
                    "name": new_cnt["name"],
                    "status": "open",
                    "current_token": new_cnt["currentToken"],
                    "queue_count": 0,
                    "avg_mins": new_cnt["avgMins"],
                }
            ).execute()
            return {"counter": new_cnt, "centres": self.get_centres()}
        for c in self.centres:
            if c["id"] == centre_id:
                c["counters"].append(new_cnt)
                return {"counter": new_cnt, "centres": self.get_centres()}
        return None

    def delete_counter(self, centre_id: str, counter_id: str) -> Optional[dict[str, Any]]:
        centre = self.get_centre(centre_id)
        if not centre or len(centre["counters"]) <= 1:
            return None
        if self.mode == "supabase" and self.client:
            self.client.table("counters").delete().eq("id", counter_id).eq("centre_id", centre_id).execute()
            return {"centres": self.get_centres()}
        for c in self.centres:
            if c["id"] == centre_id:
                c["counters"] = [cnt for cnt in c["counters"] if cnt["id"] != counter_id]
                return {"centres": self.get_centres()}
        return None


repo = QueueRepository()
