import hmac
import os
import secrets

import requests
from flask import Blueprint, jsonify, redirect, request, session


account = Blueprint("account", __name__)


def _setting(name):
    value = os.getenv(name, "").strip()
    if not value:
        raise RuntimeError(f"{name} is not configured")
    return value


def _current_user():
    token = request.headers.get("Authorization", "").removeprefix("Bearer ").strip()
    if not token:
        return None
    url = _setting("SUPABASE_URL").rstrip("/") + "/auth/v1/user"
    response = requests.get(url, headers={"apikey": _setting("SUPABASE_ANON_KEY"), "Authorization": f"Bearer {token}"}, timeout=15)
    return response.json() if response.ok else None


@account.get("/api/account/config")
def client_config():
    try:
        return jsonify({
            "supabaseUrl": _setting("SUPABASE_URL"),
            "supabaseAnonKey": _setting("SUPABASE_ANON_KEY"),
            "paymentAmount": float(os.getenv("FLW_PAYMENT_AMOUNT", "5000")),
            "paymentCurrency": os.getenv("FLW_PAYMENT_CURRENCY", "NGN"),
        })
    except RuntimeError as error:
        return jsonify({"error": str(error)}), 503


@account.post("/api/payments")
def create_payment():
    try:
        user = _current_user()
        if not user:
            return jsonify({"error": "Sign in before making a payment."}), 401
        amount = float(os.getenv("FLW_PAYMENT_AMOUNT", "5000"))
        currency = os.getenv("FLW_PAYMENT_CURRENCY", "NGN").upper()
        tx_ref = f"web-{secrets.token_urlsafe(18)}"
        callback = request.url_root.rstrip("/") + "/payment/callback"
        payload = {
            "tx_ref": tx_ref, "amount": amount, "currency": currency,
            "redirect_url": callback,
            "customer": {"email": user.get("email") or f"{user['id']}@phone.user", "name": user.get("user_metadata", {}).get("full_name", "Customer"), "phonenumber": user.get("phone", "")},
            "customizations": {"title": os.getenv("FLW_PAYMENT_TITLE", "Premium access"), "description": "Direct test payment"},
            "meta": {"user_id": user["id"]},
        }
        response = requests.post("https://api.flutterwave.com/v3/payments", json=payload, headers={"Authorization": f"Bearer {_setting('FLW_SECRET_KEY')}", "Content-Type": "application/json"}, timeout=30)
        data = response.json()
        if not response.ok or data.get("status") != "success":
            return jsonify({"error": data.get("message", "Flutterwave could not initialize payment.")}), 502
        session.setdefault("pending_payments", {})[tx_ref] = {"amount": amount, "currency": currency, "user_id": user["id"]}
        session.modified = True
        return jsonify({"link": data["data"]["link"], "txRef": tx_ref})
    except (RuntimeError, requests.RequestException, ValueError) as error:
        return jsonify({"error": str(error)}), 503


@account.post("/api/account/session")
def account_session():
    try:
        user = _current_user()
        if not user:
            session.pop("supabase_user_id", None)
            return jsonify({"error": "Invalid or expired authentication token."}), 401
        session["supabase_user_id"] = user["id"]
        session.modified = True
        return jsonify({"userId": user["id"]})
    except (RuntimeError, requests.RequestException, KeyError) as error:
        return jsonify({"error": str(error)}), 503


@account.delete("/api/account/session")
def clear_account_session():
    session.pop("supabase_user_id", None)
    session.modified = True
    return "", 204


@account.get("/payment/callback")
def payment_callback():
    tx_ref = request.args.get("tx_ref", "")
    pending = session.get("pending_payments", {}).get(tx_ref)
    transaction_id = request.args.get("transaction_id", "")
    if request.args.get("status") != "successful" or not pending or not transaction_id.isdigit():
        return redirect("/?payment=cancelled")
    try:
        response = requests.get(f"https://api.flutterwave.com/v3/transactions/{transaction_id}/verify", headers={"Authorization": f"Bearer {_setting('FLW_SECRET_KEY')}"}, timeout=30)
        data = response.json().get("data", {}) if response.ok else {}
        valid = data.get("status") == "successful" and hmac.compare_digest(str(data.get("tx_ref", "")), tx_ref) and str(data.get("currency", "")).upper() == pending["currency"] and float(data.get("amount", 0)) >= pending["amount"]
        if valid:
            session["pending_payments"].pop(tx_ref, None)
            session.modified = True
            return redirect("/?payment=successful")
    except (RuntimeError, requests.RequestException, ValueError, TypeError):
        pass
    return redirect("/?payment=failed")


@account.post("/api/flutterwave/webhook")
def flutterwave_webhook():
    expected = os.getenv("FLW_SECRET_HASH", "")
    received = request.headers.get("verif-hash", "")
    if not expected or not hmac.compare_digest(received, expected):
        return "", 401
    return "", 200

