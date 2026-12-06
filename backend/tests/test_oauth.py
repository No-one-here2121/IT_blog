import httpx
from fastapi.testclient import TestClient


def test_google_oauth_requires_server_credentials(client: TestClient, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", None)
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", None)

    response = client.get("/api/v1/auth/oauth/google/authorize")
    assert response.status_code == 503


def test_google_authorize_url_uses_configured_callback(client: TestClient, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "test-client-id")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "test-client-secret")
    monkeypatch.setattr(settings, "GOOGLE_REDIRECT_URI", "http://localhost:8000/auth/google/callback")

    response = client.get("/api/v1/auth/oauth/google/authorize")
    assert response.status_code == 200
    data = response.json()
    assert data["provider"] == "google"
    assert data["is_configured"] is True
    assert "redirect_uri=http%3A%2F%2Flocalhost%3A8000%2Fauth%2Fgoogle%2Fcallback" in data["authorize_url"]


def test_google_oauth_rejects_unverified_client_profile(client: TestClient):
    response = client.post("/api/v1/auth/oauth/google", json={
        "provider": "google",
        "email": "spoofed@example.com",
        "name": "Unverified User",
    })
    assert response.status_code == 400


def test_google_oauth_rejects_access_token(client: TestClient):
    response = client.post("/api/v1/auth/oauth/google", json={
        "provider": "google",
        "token": "opaque-access-token",
    })
    assert response.status_code == 400


def test_google_oauth_registers_only_verified_google_identity(client: TestClient, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "GOOGLE_CLIENT_ID", "test-client-id")
    monkeypatch.setattr(settings, "GOOGLE_CLIENT_SECRET", "test-client-secret")

    class FakeResponse:
        status_code = 200

        @staticmethod
        def json():
            return {
                "email": "auto_test_coder@gmail.com",
                "email_verified": True,
                "aud": "test-client-id",
                "name": "Auto Test Coder",
                "picture": "https://lh3.googleusercontent.com/test_avatar",
                "sub": "google-test-subject",
            }

    class FakeClient:
        def __init__(self, *_args, **_kwargs):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *_args):
            return False

        @staticmethod
        def get(*_args, **_kwargs):
            return FakeResponse()

    monkeypatch.setattr(httpx, "Client", FakeClient)
    payload = {"provider": "google", "token": "header.payload.signature"}
    first = client.post("/api/v1/auth/oauth/google", json=payload)
    assert first.status_code == 200
    first_data = first.json()
    assert first_data["user"]["email"] == "auto_test_coder@gmail.com"
    assert first_data["user"]["name"] == "Auto Test Coder"

    second = client.post("/api/v1/auth/oauth/google", json=payload)
    assert second.status_code == 200
    assert second.json()["user"]["id"] == first_data["user"]["id"]

    me = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {first_data['access_token']}"},
    )
    assert me.status_code == 200
    assert me.json()["email"] == "auto_test_coder@gmail.com"


def test_github_oauth_is_removed(client: TestClient):
    authorize = client.get("/api/v1/auth/oauth/github/authorize")
    login = client.post("/api/v1/auth/oauth/github", json={
        "provider": "github",
        "email": "should-not-login@example.com",
    })
    assert authorize.status_code == 400
    assert login.status_code == 400
