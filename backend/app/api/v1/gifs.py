import httpx
from fastapi import APIRouter, HTTPException, Query, status

from app.core.config import settings

router = APIRouter(prefix="/media", tags=["Media"])

ONLINE_FALLBACK_GIFS = [
    {"id": "fb-coding-1", "title": "Coding Fast Developer", "tags": ["code", "coding", "dev", "lap trinh", "python", "js", "react"], "url": "https://media.giphy.com/media/13HgwGsXF0aiGY/giphy.gif"},
    {"id": "fb-coding-2", "title": "Typing Code Matrix", "tags": ["code", "coding", "hacker", "terminal", "linux", "backend"], "url": "https://media.giphy.com/media/L8K62iTDkzGX6/giphy.gif"},
    {"id": "fb-coding-3", "title": "Debugging Fix Bug", "tags": ["bug", "debug", "fix", "error", "code", "dev"], "url": "https://media.giphy.com/media/CTX0pipelines/giphy.gif" if False else "https://media.giphy.com/media/3oKIPnAiaMCws8nOsE/giphy.gif"},
    {"id": "fb-deploy-1", "title": "Ship It Deploy Rocket", "tags": ["deploy", "ship", "docker", "rocket", "release", "ok", "done"], "url": "https://media.giphy.com/media/tXLpxypfSXvUc/giphy.gif"},
    {"id": "fb-clap-1", "title": "Applause Nice Job", "tags": ["clap", "nice", "good", "great", "hay", "tuyet", "like", "ok"], "url": "https://media.giphy.com/media/l3q2XhfQ8oCkm1Ts4/giphy.gif"},
    {"id": "fb-mindblown-1", "title": "Mind Blown Wow", "tags": ["wow", "mindblown", "ai", "amazing", "pro"], "url": "https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif"},
    {"id": "fb-coffee-1", "title": "Developer Coffee Break", "tags": ["coffee", "chill", "tea", "relax", "morning"], "url": "https://media.giphy.com/media/3oriO04qxVReM5rJEA/giphy.gif"},
    {"id": "fb-thumbsup-1", "title": "Thumbs Up Approved", "tags": ["ok", "approve", "yes", "thumbs", "dong y", "tot"], "url": "https://media.giphy.com/media/111ebonMs90YLu/giphy.gif"},
    {"id": "fb-cat-1", "title": "Cat Typing Laptop", "tags": ["cat", "meo", "coding", "funny", "meme", "laptop"], "url": "https://media.giphy.com/media/JIX9t2j0ZTN9S/giphy.gif"},
    {"id": "fb-fire-1", "title": "This Is Fine Fire", "tags": ["fire", "bug", "server", "crash", "prod", "hotfix"], "url": "https://media.giphy.com/media/QMHoU66sBXqqLqYvGO/giphy.gif"},
    {"id": "fb-celebrate-1", "title": "Party Celebrate Win", "tags": ["party", "win", "chuc mung", "happy", "vui"], "url": "https://media.giphy.com/media/artj92V8o75VPL7AeQ/giphy.gif"},
    {"id": "fb-thinking-1", "title": "Thinking Algorithm", "tags": ["think", "why", "hmm", "suy nghi", "algo"], "url": "https://media.giphy.com/media/d3mlE7uhX8KFgEmY/giphy.gif"},
]


async def _fetch_tenor_public_gifs(query: str, limit: int) -> list[dict]:
    """Query public Tenor v1 library as an online fallback when GIPHY_API_KEY is unset."""
    endpoint = "trending" if not query else "search"
    params = {"key": "LIVDSRZULELA", "limit": limit, "media_filter": "minimal"}
    if query:
        params["q"] = query
    async with httpx.AsyncClient(timeout=6.0) as client:
        resp = await client.get(f"https://g.tenor.com/v1/{endpoint}", params=params)
        resp.raise_for_status()
        items = []
        for entry in resp.json().get("results", []):
            media_list = entry.get("media") or []
            media = media_list[0] if media_list else {}
            gif_obj = media.get("tinygif") or media.get("gif") or {}
            url = gif_obj.get("url")
            if url:
                items.append({
                    "id": str(entry.get("id") or ""),
                    "title": entry.get("content_description") or entry.get("title") or "GIF",
                    "url": url,
                })
        return items


def _curated_fallback_gifs(query: str, limit: int) -> list[dict]:
    q = query.lower().strip()
    if not q:
        return [{"id": g["id"], "title": g["title"], "url": g["url"]} for g in ONLINE_FALLBACK_GIFS[:limit]]
    matched = [
        {"id": g["id"], "title": g["title"], "url": g["url"]}
        for g in ONLINE_FALLBACK_GIFS
        if q in g["title"].lower() or any(q in t or t in q for t in g["tags"])
    ]
    if not matched:
        matched = [{"id": g["id"], "title": g["title"], "url": g["url"]} for g in ONLINE_FALLBACK_GIFS]
    return matched[:limit]


@router.get("/gifs")
async def search_gifs(
    query: str = Query(default="", max_length=100),
    limit: int = Query(default=12, ge=1, le=25),
):
    query = query.strip()
    if query and len(query) < 2:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="GIF search queries must contain at least 2 characters.",
        )

    if settings.GIPHY_API_KEY:
        endpoint = "trending" if not query else "search"
        params = {
            "api_key": settings.GIPHY_API_KEY,
            "limit": limit,
            "rating": "pg",
            "lang": "vi",
        }
        if query:
            params["q"] = query

        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                response = await client.get(
                    f"https://api.giphy.com/v1/gifs/{endpoint}",
                    params=params,
                )
            response.raise_for_status()
            results = []
            for gif in response.json().get("data", []):
                images = gif.get("images") or {}
                image = images.get("fixed_width") or images.get("original") or {}
                if image.get("url"):
                    results.append({
                        "id": gif.get("id"),
                        "title": gif.get("title") or "GIF",
                        "url": image["url"],
                    })
            if results:
                return {"items": results}
        except (httpx.HTTPStatusError, httpx.RequestError):
            pass

    try:
        tenor_items = await _fetch_tenor_public_gifs(query, limit)
        if tenor_items:
            return {"items": tenor_items}
    except (httpx.HTTPStatusError, httpx.RequestError, Exception):
        pass

    return {"items": _curated_fallback_gifs(query, limit)}
