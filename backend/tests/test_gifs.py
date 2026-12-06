import httpx
from fastapi.testclient import TestClient


def test_gif_search_requires_api_key(client: TestClient, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "GIPHY_API_KEY", None)
    response = client.get("/api/v1/media/gifs?query=coding")
    assert response.status_code == 503


def test_gif_search_returns_compact_results(client: TestClient, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "GIPHY_API_KEY", "test-key")

    class FakeResponse:
        @staticmethod
        def raise_for_status():
            return None

        @staticmethod
        def json():
            return {
                "data": [
                    {
                        "id": "gif-1",
                        "title": "Coding GIF",
                        "images": {"fixed_width": {"url": "https://giphy.example/coding.gif"}},
                    },
                    {"id": "missing-image", "images": {}},
                ]
            }

    class FakeClient:
        def __init__(self, *_args, **_kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return False

        async def get(self, url, params):
            assert url == "https://api.giphy.com/v1/gifs/search"
            assert params["q"] == "coding"
            assert params["api_key"] == "test-key"
            return FakeResponse()

    monkeypatch.setattr(httpx, "AsyncClient", FakeClient)
    response = client.get("/api/v1/media/gifs?query=coding")
    assert response.status_code == 200
    assert response.json() == {
        "items": [{
            "id": "gif-1",
            "title": "Coding GIF",
            "url": "https://giphy.example/coding.gif",
        }]
    }


def test_gif_search_without_query_returns_trending(client: TestClient, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "GIPHY_API_KEY", "test-key")

    class FakeResponse:
        @staticmethod
        def raise_for_status():
            return None

        @staticmethod
        def json():
            return {
                "data": [{
                    "id": "gif-trending",
                    "title": "Trending GIF",
                    "images": {"fixed_width": {"url": "https://giphy.example/trending.gif"}},
                }]
            }

    class FakeClient:
        def __init__(self, *_args, **_kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *_args):
            return False

        async def get(self, url, params):
            assert url == "https://api.giphy.com/v1/gifs/trending"
            assert params["api_key"] == "test-key"
            assert "q" not in params
            return FakeResponse()

    monkeypatch.setattr(httpx, "AsyncClient", FakeClient)
    response = client.get("/api/v1/media/gifs")
    assert response.status_code == 200
    assert response.json() == {
        "items": [{
            "id": "gif-trending",
            "title": "Trending GIF",
            "url": "https://giphy.example/trending.gif",
        }]
    }


def test_gif_search_rejects_one_character_query(client: TestClient, monkeypatch):
    from app.core.config import settings

    monkeypatch.setattr(settings, "GIPHY_API_KEY", "test-key")
    response = client.get("/api/v1/media/gifs?query=a")
    assert response.status_code == 422
