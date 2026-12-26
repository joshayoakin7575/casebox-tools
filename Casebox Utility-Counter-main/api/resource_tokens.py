import math
import os
import secrets

import requests
from flask import Blueprint, jsonify, session

tokens = Blueprint("resource_tokens", __name__)
WINDOW_SECONDS = 4 * 60 * 60
APP_ID = os.getenv("RESOURCE_TOKEN_APP_ID", "Casebox Utility")

def _capacity():
    return max(int(os.getenv("RESOURCE_TOKEN_CAPACITY", "100")), 1)

def _subject():
    user_id = session.get("supabase_user_id")
    if user_id:
        return f"user:{user_id}"
    anonymous_id = session.get("resource_anonymous_id")
    if not anonymous_id:
        anonymous_id = secrets.token_urlsafe(24)
        session["resource_anonymous_id"] = anonymous_id
        session.modified = True
    return f"anonymous:{anonymous_id}"

def _rpc(cost=0, consume_tokens=False, scope="default"):
    url = os.getenv("SUPABASE_URL", "").rstrip("/")
    service_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not url or not service_key:
        raise RuntimeError("Supabase resource-token storage is not configured")
    response = requests.post(f"{url}/rest/v1/rpc/use_resource_tokens", json={
        "p_subject_key": _subject(), "p_app_id": APP_ID, "p_scope": scope,
        "p_cost": max(int(cost), 0), "p_capacity": _capacity(),
        "p_window_seconds": WINDOW_SECONDS, "p_consume": consume_tokens,
    }, headers={"apikey": service_key, "Authorization": f"Bearer {service_key}", "Content-Type": "application/json"}, timeout=15)
    response.raise_for_status()
    value = response.json()
    row = value[0] if isinstance(value, list) else value
    return {"allowed": bool(row["allowed"]), "capacity": int(row["capacity"]), "remaining": int(row["remaining"]), "used": int(row["used"]), "reloadAt": row["reload_at"], "retryAfterSeconds": int(row["retry_after_seconds"]), "windowSeconds": WINDOW_SECONDS}

def note_maker_cost(total_chars):
    return min(50, 20 + math.ceil(max(total_chars, 0) / 25000) * 5)

def speech_cost(total_chars):
    return min(40, 6 + math.ceil(max(total_chars, 1) / 10000) * 2)

def consume(cost, feature):
    try:
        state = _rpc(cost=cost, consume_tokens=True)
    except (RuntimeError, requests.RequestException, KeyError, TypeError, ValueError) as error:
        return False, {"error": f"Resource token service unavailable: {error}", "retryAfterSeconds": 60, "serviceUnavailable": True}
    if not state["allowed"]:
        state.update({"error": f"Not enough resource tokens for {feature}.", "required": max(int(cost), 1)})
    return state["allowed"], state

@tokens.get("/api/tokens")
def token_status():
    try:
        return jsonify(_rpc())
    except (RuntimeError, requests.RequestException, KeyError, TypeError, ValueError) as error:
        return jsonify({"error": str(error)}), 503


