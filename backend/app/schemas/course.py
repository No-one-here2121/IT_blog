from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class CourseSource(BaseModel):
    name: str
    url: HttpUrl
    note: Optional[str] = None


class LessonCreate(BaseModel):
    title: str
    description: Optional[str] = None
    content: Optional[str] = ""
    video_url: Optional[str] = None
    duration_minutes: int = 15
    order_index: int = 0
    learning_objectives: List[str] = Field(default_factory=list)
    challenge: Optional[str] = None
    tips: Optional[str] = None


class LessonUpdate(BaseModel):
    id: Optional[int] = None
    title: str
    description: Optional[str] = None
    content: Optional[str] = ""
    video_url: Optional[str] = None
    duration_minutes: int = 15
    order_index: Optional[int] = 0
    learning_objectives: Optional[List[str]] = None
    challenge: Optional[str] = None
    tips: Optional[str] = None


class LessonPatchRequest(BaseModel):
    video_url: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None
    duration_minutes: Optional[int] = None
    learning_objectives: Optional[List[str]] = None
    challenge: Optional[str] = None
    tips: Optional[str] = None


class LessonResponse(BaseModel):
    id: int
    course_id: int
    title: str
    slug: str
    description: Optional[str] = None
    content: str
    video_url: Optional[str] = None
    duration_minutes: int
    order_index: int
    learning_objectives: List[str] = Field(default_factory=list)
    challenge: Optional[str] = None
    tips: Optional[str] = None
    is_completed: bool = False

    model_config = ConfigDict(from_attributes=True)


class CourseCreate(BaseModel):
    title: str
    description: str
    category_id: Optional[int] = None
    category_name: Optional[str] = None
    level: str = "beginner"
    cover_image: Optional[str] = None
    prerequisites: Optional[str] = ""
    learning_outcomes: List[str] = Field(default_factory=list)
    capstone_project: Optional[str] = None
    sources: List[CourseSource] = Field(default_factory=list)
    lessons: Optional[List[LessonCreate]] = None


class CourseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category_id: Optional[int] = None
    category_name: Optional[str] = None
    level: Optional[str] = None
    cover_image: Optional[str] = None
    prerequisites: Optional[str] = None
    learning_outcomes: Optional[List[str]] = None
    capstone_project: Optional[str] = None
    sources: Optional[List[CourseSource]] = None
    status: Optional[str] = None
    lessons: Optional[List[LessonUpdate]] = None


class CourseResponse(BaseModel):
    id: int
    title: str
    slug: str
    description: str
    prerequisites: Optional[str] = ""
    learning_outcomes: List[str] = Field(default_factory=list)
    capstone_project: Optional[str] = None
    sources: List[CourseSource] = Field(default_factory=list)
    level: str
    cover_image: Optional[str] = None
    instructor_name: Optional[str] = None
    category_name: Optional[str] = None
    total_lessons: int = 0
    enrolled_students: int = 0
    user_progress_percent: float = 0.0
    is_enrolled: bool = False
    lessons: List[LessonResponse] = []
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CourseDetailResponse(BaseModel):
    id: int
    title: str
    slug: str
    description: str
    prerequisites: Optional[str] = ""
    learning_outcomes: List[str] = Field(default_factory=list)
    capstone_project: Optional[str] = None
    sources: List[CourseSource] = Field(default_factory=list)
    level: str
    cover_image: Optional[str] = None
    instructor_name: Optional[str] = None
    category_name: Optional[str] = None
    lessons: List[LessonResponse] = []
    total_lessons: int = 0
    completed_lessons: int = 0
    enrolled_students: int = 0
    user_progress_percent: float = 0.0
    is_enrolled: bool = False
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class EnrollmentResponse(BaseModel):
    course_id: int
    status: str
    enrolled_at: datetime


class LessonProgressToggle(BaseModel):
    lesson_id: int
    is_completed: bool
    completed_lessons: int
    total_lessons: int
    progress_percent: float
