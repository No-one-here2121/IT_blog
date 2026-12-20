from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.security import create_access_token, get_password_hash
from app.models.course import Course, CourseLesson
from app.models.user import User


def test_course_content_requires_enrollment(
    client: TestClient,
    db_session: Session,
    test_user: User
):
    catalog_response = client.get("/api/v1/courses")
    assert catalog_response.status_code == 200
    catalog = catalog_response.json()

    python_course = next(
        course for course in catalog
        if course["slug"] == "python-can-ban-tu-duy-lap-trinh"
    )
    assert python_course["total_lessons"] == 3
    assert python_course["lessons"] == []
    assert python_course["sources"] == []
    assert python_course["capstone_project"] is None

    python_detail = client.get(f"/api/v1/courses/{python_course['slug']}")
    assert python_detail.status_code == 200
    assert python_detail.json()["lessons"] == []
    assert python_detail.json()["sources"] == []
    assert python_detail.json()["capstone_project"] is None

    student = User(
        email="course_student@example.com",
        username="course_student",
        name="Course Student",
        hashed_password=get_password_hash("Password123!"),
        is_active=True
    )
    db_session.add(student)
    db_session.commit()
    student_headers = {
        "Authorization": f"Bearer {create_access_token(subject=student.id)}"
    }

    student_detail = client.get(
        f"/api/v1/courses/{python_course['slug']}",
        headers=student_headers
    )
    assert student_detail.status_code == 200
    assert student_detail.json()["lessons"] == []

    python_record = db_session.query(Course).filter(
        Course.slug == python_course["slug"]
    ).first()
    first_lesson = db_session.query(CourseLesson).filter(
        CourseLesson.course_id == python_record.id
    ).first()
    blocked_progress = client.post(
        f"/api/v1/courses/{python_record.id}/lessons/{first_lesson.id}/complete",
        headers=student_headers
    )
    assert blocked_progress.status_code == 403

    unauthenticated_enrollment = client.post(
        f"/api/v1/courses/{python_course['id']}/enroll"
    )
    assert unauthenticated_enrollment.status_code == 401

    enrollment = client.post(
        f"/api/v1/courses/{python_course['id']}/enroll",
        headers=student_headers
    )
    assert enrollment.status_code == 201

    enrolled_detail = client.get(
        f"/api/v1/courses/{python_course['slug']}",
        headers=student_headers
    )
    assert enrolled_detail.status_code == 200
    assert len(enrolled_detail.json()["lessons"]) == 3
    assert enrolled_detail.json()["lessons"][0]["content"]

    added_courses = {
        course["slug"]: course
        for course in catalog
        if course["slug"] in {
            "python-trung-cap-oop-ung-dung",
            "python-nang-cao-async-kien-truc-toi-uu",
            "html-css-trung-cap-responsive-giao-dien",
            "html-css-nang-cao-design-system"
        }
    }
    assert len(added_courses) == 4
    assert {course["level"] for course in added_courses.values()} == {
        "intermediate",
        "advanced"
    }
    assert all(course["total_lessons"] == 4 for course in added_courses.values())
