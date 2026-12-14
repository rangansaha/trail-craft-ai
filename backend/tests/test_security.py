import time
from uuid import uuid4

import jwt
import pytest
from fastapi.testclient import TestClient

from app.main import app, CORS_ORIGINS
from app.security import origin


@pytest.fixture
def client():
    return TestClient(app)


@pytest.mark.parametrize("path", ["/docs", "/redoc", "/openapi.json", "/ai/test"])
def test_no_debug_routes(client, path):
    response = client.post(path, json={}) if path == "/ai/test" else client.get(path)
    assert response.status_code == 404
    assert response.headers["cache-control"] == "no-store"
    assert response.headers["x-content-type-options"] == "nosniff"


@pytest.mark.parametrize("value", ["*", "null", "http://example.com", "https://*.example.com",
                                   "https://example.com/path", "https://user@example.com"])
def test_invalid_origin(value):
    with pytest.raises(ValueError):
        origin(value)


def test_cors(client):
    headers = {"Origin": CORS_ORIGINS[0], "Access-Control-Request-Method": "DELETE",
               "Access-Control-Request-Headers": "Authorization"}
    response = client.options("/trips/1", headers=headers)
    assert response.headers["access-control-allow-origin"] == CORS_ORIGINS[0]
    assert "access-control-allow-credentials" not in response.headers
    headers["Origin"] = "https://untrusted.invalid"
    assert client.options("/trips/1", headers=headers).status_code == 400
    assert client.get("/trips", headers=headers).status_code == 403


@pytest.mark.parametrize("changes", [
    {"destination": "<script>alert(1)</script>"}, {"country": "a\nb"},
    {"destination": " "}, {"interests": ["foo"] * 21}, {"days": 31},
    {"travelers": 51}, {"travel_style": "admin"}, {"budget": 1000001},
    {"user_id": "another-user"}, {"interests": ["<img>"]},
])
def test_input_rejected_before_generation(client, make_trip, changes):
    response = client.post("/trip/plan/stream", json=make_trip().model_dump() | changes)
    assert response.status_code == 422
    assert "<" not in response.text


def test_body_and_shared_rate_limit(client):
    assert client.post("/trip/plan", content="text").status_code == 415
    assert client.post("/trip/plan", json={"x": "a"*16384}).status_code == 413
    for i in range(4):
        assert client.post("/trip/plan", json={}, headers={"X-Forwarded-For": str(i)}).status_code == 422
    response = client.post("/trip/plan/stream", json={})
    assert response.status_code == 429
    assert response.headers["retry-after"] == "60"


@pytest.mark.parametrize("changes", [
    {"aud": "anon"}, {"iss": "https://other.example/auth/v1"}, {"role": "service_role"},
    {"exp": None}, {"exp": 1}, {"sub": "invalid"}, {"is_anonymous": True},
])
def test_reject_wrong_claims(client, monkeypatch, changes):
    secret = uuid4().hex + uuid4().hex
    monkeypatch.setenv("SUPABASE_URL", "https://project.example")
    monkeypatch.setenv("SUPABASE_JWT_SECRET", secret)
    claims = dict(sub=str(uuid4()), aud="authenticated", iss="https://project.example/auth/v1",
                  exp=int(time.time())+300, iat=int(time.time()), role="authenticated")
    claims.update(changes)
    token = jwt.encode({k: v for k, v in claims.items() if v is not None}, secret, algorithm="HS256")
    headers = {"Authorization": f"Bearer {token}"}
    assert client.get("/trips", headers=headers).status_code == 401
    assert client.post("/trip/plan", json={}, headers=headers).status_code == 401


def test_asymmetric_verification(monkeypatch):
    from cryptography.hazmat.primitives.asymmetric import ec
    from app import auth

    key = ec.generate_private_key(ec.SECP256R1())
    public = jwt.PyJWK.from_dict(jwt.algorithms.ECAlgorithm.to_jwk(key.public_key(), as_dict=True))
    monkeypatch.setenv("SUPABASE_URL", "https://project.example")
    monkeypatch.delenv("SUPABASE_JWT_SECRET", raising=False)
    monkeypatch.setattr(jwt.PyJWKClient, "get_signing_key_from_jwt", lambda self, token: public)
    claims = dict(sub=str(uuid4()), aud="authenticated", iss="https://project.example/auth/v1",
                  exp=int(time.time())+300, iat=int(time.time()), role="authenticated")
    token = jwt.encode(claims, key, algorithm="ES256", headers={"kid": "example"})
    assert auth.optional_claims("Bearer " + token)["sub"] == claims["sub"]
