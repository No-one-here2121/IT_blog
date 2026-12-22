import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from app.models.user import User


def test_courses_syllabus_and_progress(client: TestClient, db_session: Session, test_user: User, test_user_token: str):
    headers = {"Authorization": f"Bearer {test_user_token}"}

    # 1. Regular user cannot create a course -> 403 Forbidden
    course_payload = {
        "title": "Khóa học FastAPI Masterclass 2026",
        "description": "Thành thạo xây dựng REST API & GraphQL chuẩn Enterprise với FastAPI, Pydantic v2 và PostgreSQL",
        "level": "intermediate",
        "prerequisites": "Biết Python căn bản.",
        "learning_outcomes": ["Thiết kế REST API.", "Kiểm thử endpoint."],
        "capstone_project": "Xây dựng API quản lý thư viện.",
        "sources": [
            {"name": "FastAPI Docs", "url": "https://fastapi.tiangolo.com/", "note": "Tài liệu chính thức"}
        ],
        "lessons": [
            {
                "title": "Bài 1: Cài đặt và Kiến trúc Dependency Injection",
                "content": "Tổng quan về FastAPI deps và lifespan...",
                "duration_minutes": 20,
                "learning_objectives": ["Dùng Depends."],
                "challenge": "Tạo dependency dùng chung.",
                "tips": "Giữ dependency nhỏ."
            },
            {
                "title": "Bài 2: SQLAlchemy 2.0 Async Session & Caching Redis",
                "content": "Chi tiết kết nối asyncpg và cache-aside pattern...",
                "duration_minutes": 35
            }
        ]
    }
    forbidden_resp = client.post("/api/v1/courses", json=course_payload, headers=headers)
    assert forbidden_resp.status_code == 403
    assert "Quản trị viên" in forbidden_resp.json()["detail"]

    # 2. Admin user can create course -> 201 Created
    test_user.is_superuser = True
    db_session.commit()

    create_resp = client.post("/api/v1/courses", json=course_payload, headers=headers)
    assert create_resp.status_code == 201
    course_data = create_resp.json()
    course_id = course_data["id"]
    slug = course_data["slug"]
    assert course_data["total_lessons"] == 2
    assert len(course_data["lessons"]) == 2
    assert course_data["prerequisites"] == "Biết Python căn bản."
    assert course_data["learning_outcomes"] == ["Thiết kế REST API.", "Kiểm thử endpoint."]
    assert course_data["capstone_project"] == "Xây dựng API quản lý thư viện."
    assert course_data["sources"][0]["name"] == "FastAPI Docs"
    assert course_data["lessons"][0]["learning_objectives"] == ["Dùng Depends."]
    assert course_data["lessons"][0]["challenge"] == "Tạo dependency dùng chung."
    lesson_1_id = course_data["lessons"][0]["id"]
    lesson_2_id = course_data["lessons"][1]["id"]

    # 2. List courses
    list_resp = client.get("/api/v1/courses?level=intermediate", headers=headers)
    assert list_resp.status_code == 200
    courses = list_resp.json()
    assert len(courses) >= 1
    created_c = next(c for c in courses if c["id"] == course_id)
    assert created_c["total_lessons"] == 2

    catalog_resp = client.get("/api/v1/courses", headers=headers)
    assert catalog_resp.status_code == 200
    catalog = catalog_resp.json()
    python_course = next(c for c in catalog if c["slug"] == "python-can-ban-tu-duy-lap-trinh")
    assert python_course["total_lessons"] == 3
    assert any("MIT OpenCourseWare" in source["name"] for source in python_course["sources"])
    assert python_course["lessons"][0]["learning_objectives"]

    # 3. Get course detail by slug
    detail_resp = client.get(f"/api/v1/courses/{slug}", headers=headers)
    assert detail_resp.status_code == 200
    assert detail_resp.json()["id"] == course_id
    assert detail_resp.json()["sources"][0]["url"] == "https://fastapi.tiangolo.com/"

    update_resp = client.put(
        f"/api/v1/courses/{course_id}",
        json={
            "prerequisites": "Biết Python và HTTP.",
            "learning_outcomes": ["Thiết kế API có xác thực."],
            "capstone_project": "Xây dựng API thư viện có kiểm thử.",
            "sources": [
                {"name": "FastAPI Docs", "url": "https://fastapi.tiangolo.com/", "note": "Tài liệu cập nhật"}
            ],
            "lessons": [
                {
                    "id": lesson_1_id,
                    "title": course_data["lessons"][0]["title"],
                    "duration_minutes": 20,
                    "content": "Nội dung cập nhật",
                    "learning_objectives": ["Tạo dependency có thể tái sử dụng."],
                    "challenge": "Viết dependency kiểm tra quyền.",
                    "tips": "Giữ dependency tập trung."
                },
                {
                    "id": lesson_2_id,
                    "title": course_data["lessons"][1]["title"],
                    "duration_minutes": 35,
                    "content": "Nội dung database",
                    "learning_objectives": ["Quản lý session."],
                    "challenge": "Kiểm thử transaction."
                }
            ]
        },
        headers=headers
    )
    assert update_resp.status_code == 200
    assert update_resp.json()["learning_outcomes"] == ["Thiết kế API có xác thực."]
    assert update_resp.json()["lessons"][0]["challenge"] == "Viết dependency kiểm tra quyền."

    # 4. Enroll into course
    enroll_resp = client.post(f"/api/v1/courses/{course_id}/enroll", headers=headers)
    assert enroll_resp.status_code == 201
    assert enroll_resp.json()["status"] == "enrolled"

    # 5. Complete Lesson 1
    comp1_resp = client.post(f"/api/v1/courses/{course_id}/lessons/{lesson_1_id}/complete", headers=headers)
    assert comp1_resp.status_code == 200
    comp1_data = comp1_resp.json()
    assert comp1_data["is_completed"] is True
    assert comp1_data["completed_lessons"] == 1
    assert comp1_data["progress_percent"] == 50.0

    # 6. Complete Lesson 2 -> Course 100% complete
    comp2_resp = client.post(f"/api/v1/courses/{course_id}/lessons/{lesson_2_id}/complete", headers=headers)
    assert comp2_resp.status_code == 200
    comp2_data = comp2_resp.json()
    assert comp2_data["is_completed"] is True
    assert comp2_data["completed_lessons"] == 2
    assert comp2_data["progress_percent"] == 100.0

    # Verify detail reflects 100% completion
    updated_detail = client.get(f"/api/v1/courses/{course_id}", headers=headers)
    assert updated_detail.status_code == 200
    assert updated_detail.json()["completed_lessons"] == 2
    assert updated_detail.json()["user_progress_percent"] == 100.0


def test_default_courses_and_lessons_seeded(client: TestClient, db_session: Session, admin_user: User, admin_token: str):
    resp = client.get("/api/v1/courses", headers={"Authorization": f"Bearer {admin_token}"})
    assert resp.status_code == 200
    courses = resp.json()
    slugs = {c["slug"]: c for c in courses}
    assert "full-stack" in slugs
    assert slugs["full-stack"]["total_lessons"] >= 6
    assert len(slugs["full-stack"]["lessons"]) >= 6


def test_existing_seeded_course_gets_missing_learning_metadata(db_session: Session, test_user: User):
    from app.api.v1.courses import ensure_default_courses_seeded
    from app.models.course import Course, CourseLesson

    course = Course(
        title="Full stack",
        slug="full-stack",
        description="Legacy seeded course",
        instructor_id=test_user.id
    )
    db_session.add(course)
    db_session.flush()
    db_session.add(CourseLesson(
        course_id=course.id,
        title="HTML",
        slug="full-stack-bai-1",
        content="Legacy lesson",
        order_index=0
    ))
    db_session.commit()

    ensure_default_courses_seeded(db_session)
    db_session.refresh(course)

    assert course.prerequisites
    assert course.learning_outcomes
    assert course.sources[0]["name"].startswith("MDN")
    assert course.lessons[0].learning_objectives
