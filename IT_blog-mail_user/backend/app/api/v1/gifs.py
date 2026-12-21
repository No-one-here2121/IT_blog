import httpx
from fastapi import APIRouter, HTTPException, Query, status

from app.core.config import settings

router = APIRouter(prefix="/media", tags=["Media"])


@router.get("/gifs")
async def search_gifs(
    query: str = Query(default="", max_length=100),
    limit: int = Query(default=12, ge=1, le=25),
):
    if not settings.GIPHY_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GIF search is not configured. Set GIPHY_API_KEY on the backend.",
        )

    query = query.strip()
    if query and len(query) < 2:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="GIF search queries must contain at least 2 characters.",
        )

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
    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="GIPHY could not complete the GIF search.",
        ) from exc
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not connect to GIPHY.",
        ) from exc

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

    return {"items": results}
