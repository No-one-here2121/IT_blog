from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, selectinload
from sqlalchemy import func
from slugify import slugify

from app.core.database import get_db
from app.models.user import User
from app.models.category import Category
from app.models.course import Course, CourseLesson, CourseEnrollment, CourseLessonProgress
from app.models.quiz import QuizQuestion
from app.schemas.course import (
    CourseCreate,
    CourseUpdate,
    CourseResponse,
    CourseDetailResponse,
    LessonCreate,
    LessonUpdate,
    LessonPatchRequest,
    LessonResponse,
    EnrollmentResponse,
    LessonProgressToggle
)
from app.api.deps import get_current_active_user, get_current_user_optional
from app.api.v1.course_catalog import ADDITIONAL_COURSES

router = APIRouter(prefix="/courses", tags=["Learning Hub & Courses"])


def ensure_default_courses_seeded(db: Session):
    admin_user = db.query(User).filter(User.is_superuser == True).first()
    if not admin_user:
        admin_user = db.query(User).first()
    if not admin_user:
        return

    defaults = [
        {
            "title": "Full stack",
            "slug": "full-stack",
            "description": "Lộ trình từ con số 0 giúp bạn làm chủ HTML5, CSS3, JavaScript ES6+, React, Node.js/Express và PostgreSQL để tự tay xây dựng ứng dụng Web Full-Stack hoàn chỉnh.",
            "level": "beginner",
            "category_name": "Fullstack",
            "cover_image": "https://th.bing.com/th/id/OIP.rM8t0CGxBDN6eaJGgJyJwAHaEc?w=262&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
            "lessons": [
                {
                    "title": "HTML",
                    "duration_minutes": 25,
                    "video_url": "https://www.youtube.com/watch?v=S0SAw6FZeCU",
                    "content": "HTML5 là nền tảng cốt lõi của mọi ứng dụng Web. Bài học hướng dẫn sử dụng thẻ ngữ nghĩa (Semantic HTML), xây dựng cấu trúc chuẩn SEO, Accessibility và hiểu cách trình duyệt dựng cây DOM."
                },
                {
                    "title": "Bài 2: CSS3, Flexbox & Grid Layout hiện đại",
                    "duration_minutes": 35,
                    "video_url": "https://www.youtube.com/watch?v=JJSoEo8JSnc",
                    "content": "Làm chủ Box Model, Flexbox cho bố cục 1 chiều và CSS Grid cho lưới 2 chiều responsive. Kết hợp CSS Variables và Media Queries để giao diện thích ứng mượt mà trên mọi màn hình."
                },
                {
                    "title": "Bài 3: JavaScript ES6+, DOM & Async/Await",
                    "duration_minutes": 45,
                    "video_url": "https://www.youtube.com/watch?v=W6NZfCO5SIk",
                    "content": "Thành thạo cú pháp ES6+ (Destructuring, Spread, Arrow Function), thao tác DOM, Event Delegation và xử lý bất đồng bộ với Promise, async/await cùng fetch API."
                },
                {
                    "title": "Bài 4: React Cơ bản: Component, Props & Hooks",
                    "duration_minutes": 40,
                    "video_url": "https://www.youtube.com/watch?v=SqcY0GlETPk",
                    "content": "Tư duy Component-based, JSX, truyền dữ liệu qua Props và quản lý trạng thái vòng đời bằng useState, useEffect kèm cleanup function tránh rò rỉ bộ nhớ."
                },
                {
                    "title": "Bài 5: Backend REST API với Node.js & Express",
                    "duration_minutes": 40,
                    "video_url": "https://www.youtube.com/watch?v=Oe421EPjeBE",
                    "content": "Thiết kế RESTful API chuẩn HTTP Methods và Status Codes, xây dựng Middleware xác thực, validate dữ liệu đầu vào và xử lý lỗi tập trung trong Express."
                },
                {
                    "title": "Bài 6: Kết nối PostgreSQL & Triển khai Fullstack App",
                    "duration_minutes": 35,
                    "video_url": "https://www.youtube.com/watch?v=qw--VYLpxG4",
                    "content": "Kết nối Backend với PostgreSQL qua Connection Pool, chống SQL Injection bằng Parameterized Queries, cấu hình CORS và biến môi trường để đưa ứng dụng lên Production."
                }
            ]
        },
        {
            "title": "Khóa học FastAPI & Microservices Masterclass 2026",
            "slug": "fastapi-microservices-masterclass",
            "description": "Xây dựng hệ thống RESTful API chuẩn Enterprise, tích hợp xác thực JWT, Redis Caching, PostgreSQL ORM SQLAlchemy 2.0, Pytest và Docker.",
            "level": "intermediate",
            "category_name": "Backend",
            "cover_image": "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80",
            "lessons": [
                {
                    "title": "Bài 1: Kiến trúc Dependency Injection & Lifespan trong FastAPI",
                    "duration_minutes": 25,
                    "video_url": "https://www.youtube.com/watch?v=0rsXZXb3vEQ",
                    "content": "FastAPI cung cấp hệ thống Dependency Injection cực kỳ mạnh mẽ và dễ mở rộng. Dùng Lifespan context manager để khởi tạo connection pools trước khi nhận request và giải phóng an toàn khi ứng dụng shutdown."
                },
                {
                    "title": "Bài 2: Tối ưu kết nối Async SQLAlchemy 2.0 & Connection Pooling",
                    "duration_minutes": 35,
                    "video_url": "https://www.youtube.com/watch?v=0rsXZXb3vEQ",
                    "content": "SQLAlchemy 2.0 chuyển hẳn sang phong cách Async native với async_sessionmaker. Việc tối ưu kích thước pool_size và pool_recycle giúp hệ thống tránh tình trạng nghẽn connection khi hàng nghìn request đổ về đồng thời."
                },
                {
                    "title": "Bài 3: Triển khai Caching với Redis và Rate Limiter",
                    "duration_minutes": 30,
                    "video_url": "https://www.youtube.com/watch?v=0rsXZXb3vEQ",
                    "content": "Caching giúp giảm tải tới 90% truy vấn trực tiếp vào Database. Khi kết hợp với Sliding Window Rate Limiting, hệ thống sẽ được bảo vệ tuyệt đối trước các đợt tấn công DoS hoặc spam API."
                },
                {
                    "title": "Bài 4: Xác thực JWT, OAuth2 & Phân quyền RBAC nâng cao",
                    "duration_minutes": 40,
                    "video_url": "https://www.youtube.com/watch?v=0A_GcXBC-3Q",
                    "content": "Triển khai luồng Access Token ngắn hạn kết hợp Refresh Token, băm mật khẩu an toàn với bcrypt và thiết kế dependency phân quyền RBAC tái sử dụng cho mọi router."
                },
                {
                    "title": "Bài 5: Viết Unit Test & Integration Test với Pytest + Docker",
                    "duration_minutes": 35,
                    "video_url": "https://www.youtube.com/watch?v=0rsXZXb3vEQ",
                    "content": "Cấu hình Pytest cùng FastAPI TestClient và transaction rollback độc lập cho từng test case, kiểm thử đầy đủ Happy Path, Validation (422) và Permission Denied (403)."
                }
            ]
        },
        {
            "title": "Khóa học Lập trình React 19 & Next.js Thực chiến",
            "slug": "react-19-nextjs-thuc-chien",
            "description": "Làm chủ Server Actions, Server Components, Zustand state management, TanStack Query và Tailwind CSS để xây dựng web application hiệu năng cao.",
            "level": "beginner",
            "category_name": "Frontend",
            "cover_image": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
            "lessons": [
                {
                    "title": "Bài 1: Nền tảng React 19, Hooks và State Management",
                    "duration_minutes": 30,
                    "video_url": "https://www.youtube.com/watch?v=SqcY0GlETPk",
                    "content": "Làm quen với các tính năng mới trong React 19: Action Hooks, useActionState, useOptimistic. Hiểu rõ sự khác biệt giữa Client Components và React Server Components (RSC)."
                },
                {
                    "title": "Bài 2: Tối ưu render, memoization và Responsive Tailwind",
                    "duration_minutes": 40,
                    "video_url": "https://www.youtube.com/watch?v=SqcY0GlETPk",
                    "content": "Hướng dẫn tối ưu re-render với useMemo, useCallback, kết hợp Tailwind CSS xây dựng giao diện chuẩn responsive trên mọi thiết bị."
                },
                {
                    "title": "Bài 3: Next.js App Router, Server Components & Server Actions",
                    "duration_minutes": 45,
                    "video_url": "https://www.youtube.com/watch?v=wm5gMKuwSYk",
                    "content": "Làm chủ App Router, phân biệt SSR/SSG/ISR/Streaming với Suspense và sử dụng Server Actions ('use server') để cập nhật dữ liệu an toàn."
                },
                {
                    "title": "Bài 4: Quản lý State toàn cục với Zustand & TanStack Query",
                    "duration_minutes": 35,
                    "video_url": "https://www.youtube.com/watch?v=SqcY0GlETPk",
                    "content": "Tách biệt Client UI State (Zustand + persist) và Server Cache State (TanStack Query), áp dụng Optimistic Updates mang lại trải nghiệm phản hồi tức thì."
                },
                {
                    "title": "Bài 5: Tối ưu SEO, Core Web Vitals & Deploy lên Vercel",
                    "duration_minutes": 30,
                    "video_url": "https://www.youtube.com/watch?v=wm5gMKuwSYk",
                    "content": "Đo lường và tối ưu các chỉ số LCP, INP, CLS, thực hiện Code Splitting với dynamic import và triển khai tự động lên Vercel."
                }
            ]
        },
        {
            "title": "Khóa học DevOps Thực chiến: Docker, Kubernetes & CI/CD",
            "slug": "devops-docker-k8s-cicd",
            "description": "Tự động hóa triển khai sản phẩm lên Kubernetes Cluster, quản lý bí mật bảo mật, giám sát Prometheus/Grafana và xây dựng pipeline CI/CD với GitHub Actions.",
            "level": "advanced",
            "category_name": "DevOps",
            "cover_image": "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=80",
            "lessons": [
                {
                    "title": "Bài 1: Docker Multi-Stage Build tối ưu hoá dung lượng",
                    "duration_minutes": 25,
                    "video_url": "https://www.youtube.com/watch?v=hBYkWQvPVkY",
                    "content": "Kỹ thuật Multi-stage build giúp giảm kích thước Docker image từ hàng trăm MB xuống còn vài chục MB, tối ưu tốc độ kéo thả image khi deploy."
                },
                {
                    "title": "Bài 2: Thiết lập K8s Deployment, Service và HPA",
                    "duration_minutes": 45,
                    "video_url": "https://www.youtube.com/watch?v=DUZEw07g0Gs",
                    "content": "Triển khai K8s Deployment với RollingUpdate strategy không gián đoạn dịch vụ (Zero-downtime), cấu hình Horizontal Pod Autoscaler."
                },
                {
                    "title": "Bài 3: Xây dựng CI/CD Pipeline tự động với GitHub Actions",
                    "duration_minutes": 35,
                    "video_url": "https://www.youtube.com/watch?v=R8_veQiYBjI",
                    "content": "Thiết kế workflow tự động chạy Lint, Pytest, Vite Build và đóng gói Docker image mỗi khi có Pull Request hoặc push lên nhánh chính."
                },
                {
                    "title": "Bài 4: Giám sát Production với Prometheus & Grafana",
                    "duration_minutes": 40,
                    "video_url": "https://www.youtube.com/watch?v=h4Sl21AKiDg",
                    "content": "Thu thập metrics RPS, độ trễ P95/P99 và tỷ lệ lỗi 5xx bằng Prometheus, trực quan hóa dashboard trên Grafana và cấu hình cảnh báo sự cố."
                }
            ]
        },
        {
            "title": "Lập trình Python & Cấu trúc dữ liệu từ Zero đến Hero",
            "slug": "python-dsa-zero-to-hero",
            "description": "Nắm vững Python hiện đại (3.11+), lập trình hướng đối tượng, cấu trúc dữ liệu (HashMap, Tree, Graph) và tư duy giải thuật chinh phục phỏng vấn Big Tech.",
            "level": "beginner",
            "category_name": "Backend",
            "cover_image": "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800&q=80",
            "lessons": [
                {
                    "title": "Bài 1: Python Core: Kiểu dữ liệu, Comprehension & Generator",
                    "duration_minutes": 30,
                    "video_url": "https://www.youtube.com/watch?v=_uQrJ0TkZlc",
                    "content": "Hiểu rõ độ phức tạp Big-O của List, Tuple, Set, Dict, viết code Pythonic với Comprehension và xử lý file lớn tiết kiệm RAM bằng Generator."
                },
                {
                    "title": "Bài 2: OOP & Design Patterns thực chiến trong Python",
                    "duration_minutes": 35,
                    "video_url": "https://www.youtube.com/watch?v=Ej_02ICOIgs",
                    "content": "Thiết kế Class, Protocol, Type Hints và áp dụng các Design Patterns phổ biến như Strategy, Factory và Repository Pattern."
                },
                {
                    "title": "Bài 3: Cấu trúc dữ liệu: Array, HashMap, Stack, Queue & Tree",
                    "duration_minutes": 45,
                    "video_url": "https://www.youtube.com/watch?v=pkYVSkZ2MgU",
                    "content": "Cài đặt Stack, Queue (deque), HashMap và thành thạo duyệt cây nhị phân theo chiều sâu (DFS) và chiều rộng (BFS)."
                },
                {
                    "title": "Bài 4: Thuật toán Sắp xếp, Tìm kiếm & Quy hoạch động",
                    "duration_minutes": 50,
                    "video_url": "https://www.youtube.com/watch?v=oBt53YbR9Kk",
                    "content": "Nắm vững Binary Search, Merge Sort, Quick Sort và phương pháp giải bài toán Quy hoạch động (Dynamic Programming) từ Memoization đến Tabulation."
                }
            ]
        },
        {
            "title": "SQL & Thiết kế Cơ sở dữ liệu PostgreSQL Thực chiến",
            "slug": "sql-postgresql-thuc-chien",
            "description": "Thiết kế schema chuẩn 3NF, viết truy vấn phức tạp với CTE & Window Functions, tối ưu Index B-Tree/GIN bằng EXPLAIN ANALYZE và xử lý Transaction an toàn.",
            "level": "intermediate",
            "category_name": "Database",
            "cover_image": "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80",
            "lessons": [
                {
                    "title": "Bài 1: Chuẩn hóa dữ liệu (1NF - 3NF) & Thiết kế Schema ERD",
                    "duration_minutes": 30,
                    "video_url": "https://www.youtube.com/watch?v=qw--VYLpxG4",
                    "content": "Chuyển đổi bài toán nghiệp vụ thành lược đồ ERD chuẩn 3NF, thiết lập Foreign Key, Unique Constraint và chọn đúng kiểu dữ liệu PostgreSQL."
                },
                {
                    "title": "Bài 2: Truy vấn nâng cao: JOIN, CTE & Window Functions",
                    "duration_minutes": 40,
                    "video_url": "https://www.youtube.com/watch?v=qw--VYLpxG4",
                    "content": "Thành thạo INNER/LEFT JOIN, tổ chức truy vấn sạch với CTE (WITH ... AS) và phân tích xếp hạng dữ liệu bằng Window Functions."
                },
                {
                    "title": "Bài 3: Tối ưu hiệu năng với Index (B-Tree, GIN) & EXPLAIN ANALYZE",
                    "duration_minutes": 45,
                    "video_url": "https://www.youtube.com/watch?v=qw--VYLpxG4",
                    "content": "Đọc hiểu Query Execution Plan, phân biệt Seq Scan vs Index Scan và tạo Composite/Partial/GIN Index chuẩn xác trên PostgreSQL."
                },
                {
                    "title": "Bài 4: Transaction, Isolation Levels & Xử lý Deadlock",
                    "duration_minutes": 35,
                    "video_url": "https://www.youtube.com/watch?v=qw--VYLpxG4",
                    "content": "Hiểu rõ ACID, các mức cô lập Transaction, chống Race Condition với SELECT ... FOR UPDATE và phòng tránh Deadlock."
                }
            ]
        },
        {
            "title": "Lộ trình Frontend Web: HTML, CSS và JavaScript",
            "slug": "frontend-web-html-css-javascript",
            "description": "Lộ trình nền tảng xây dựng website accessible, responsive và có tương tác; đi từ cấu trúc HTML đến JavaScript và một sản phẩm portfolio.",
            "level": "beginner",
            "category_name": "Frontend",
            "cover_image": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80",
            "prerequisites": "Không yêu cầu kinh nghiệm lập trình; cần trình duyệt web và một trình soạn thảo mã.",
            "learning_outcomes": [
                "Tạo cấu trúc trang có ý nghĩa bằng HTML semantic.",
                "Thiết kế giao diện responsive với CSS và Flexbox/Grid.",
                "Dùng JavaScript để xử lý sự kiện và cập nhật giao diện.",
                "Kiểm tra khả năng truy cập và hoàn thiện một website portfolio."
            ],
            "capstone_project": "Xây dựng website portfolio responsive gồm trang giới thiệu, dự án, biểu mẫu liên hệ và điều hướng accessible.",
            "sources": [
                {"name": "MDN Web Docs - Learn web development", "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development", "note": "Tài liệu tham khảo HTML, CSS, JavaScript và accessibility."},
                {"name": "freeCodeCamp - Responsive Web Design", "url": "https://www.freecodecamp.org/learn/2022/responsive-web-design/", "note": "Bài học và dự án thực hành thiết kế responsive."}
            ],
            "lessons": [
                {
                    "title": "HTML semantic và cấu trúc tài liệu",
                    "duration_minutes": 40,
                    "content": "Tìm hiểu document structure, heading hierarchy, liên kết, hình ảnh, biểu mẫu và các thẻ semantic. Thực hành tạo một trang giới thiệu có cấu trúc rõ ràng.",
                    "learning_objectives": ["Phân biệt cấu trúc HTML với cách trình bày CSS.", "Chọn thẻ semantic phù hợp cho nội dung.", "Tạo biểu mẫu có label và thứ tự heading hợp lý."],
                    "challenge": "Tạo trang hồ sơ cá nhân chỉ bằng HTML semantic, có phần giới thiệu, kỹ năng, dự án và biểu mẫu liên hệ.",
                    "tips": "Dùng HTML đúng ngữ nghĩa trước khi thêm CSS; kiểm tra thứ tự heading và label biểu mẫu bằng bàn phím."
                },
                {
                    "title": "CSS responsive, Flexbox và Grid",
                    "duration_minutes": 55,
                    "content": "Tổ chức stylesheet, cascade, box model, typography và màu sắc. Dùng Flexbox cho bố cục một chiều, Grid cho bố cục hai chiều và media queries cho màn hình nhỏ.",
                    "learning_objectives": ["Giải thích cascade và box model.", "Tạo layout bằng Flexbox/Grid.", "Thiết kế mobile-first bằng media queries."],
                    "challenge": "Biến trang hồ sơ thành portfolio responsive, có lưới dự án tự co giãn trên điện thoại và máy tính.",
                    "tips": "Ưu tiên đơn vị linh hoạt, tránh chiều rộng cố định và kiểm tra giao diện ở nhiều kích thước viewport."
                },
                {
                    "title": "JavaScript tương tác và dự án portfolio",
                    "duration_minutes": 60,
                    "content": "Làm quen biến, hàm, mảng, DOM và event listener. Kết nối logic JavaScript với biểu mẫu hoặc menu, sau đó rà soát trải nghiệm bàn phím.",
                    "learning_objectives": ["Viết hàm xử lý dữ liệu đầu vào.", "Lắng nghe sự kiện và cập nhật DOM.", "Kết hợp HTML, CSS và JavaScript thành một sản phẩm."],
                    "challenge": "Hoàn thiện portfolio có menu điều hướng, lọc dự án hoặc kiểm tra dữ liệu biểu mẫu trước khi gửi.",
                    "tips": "Tránh gắn nội dung không tin cậy bằng innerHTML; cung cấp trạng thái lỗi rõ ràng cho biểu mẫu."
                }
            ]
        },
        {
            "title": "Python căn bản và tư duy lập trình",
            "slug": "python-can-ban-tu-duy-lap-trinh",
            "description": "Làm quen tư duy tính toán, Python, kiểm thử và phân rã bài toán qua các bài tập nhỏ; phù hợp người mới bắt đầu.",
            "level": "beginner",
            "category_name": "Backend",
            "cover_image": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=80",
            "prerequisites": "Không yêu cầu kinh nghiệm lập trình; nên biết thao tác tệp và cài đặt phần mềm cơ bản.",
            "learning_outcomes": [
                "Phân rã bài toán thành các bước và hàm nhỏ.",
                "Sử dụng kiểu dữ liệu, điều kiện, vòng lặp và cấu trúc dữ liệu Python.",
                "Đọc lỗi, kiểm thử hàm và cải thiện mã nguồn.",
                "Xây dựng ứng dụng dòng lệnh nhỏ có lưu trữ dữ liệu."
            ],
            "capstone_project": "Tạo ứng dụng quản lý việc cần làm chạy trên terminal, có thêm, hoàn thành, lọc và lưu danh sách vào tệp.",
            "sources": [
                {"name": "MIT OpenCourseWare - Introduction to Computer Science and Programming in Python", "url": "https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/", "note": "Bài giảng, bài tập và tài liệu môn học; hãy xem điều khoản sử dụng của MIT OCW."},
                {"name": "freeCodeCamp - Scientific Computing with Python", "url": "https://www.freecodecamp.org/learn/scientific-computing-with-python/", "note": "Lộ trình thực hành Python qua dự án."}
            ],
            "lessons": [
                {
                    "title": "Biến, kiểu dữ liệu và hàm",
                    "duration_minutes": 45,
                    "content": "Tìm hiểu biểu thức, biến, kiểu số, chuỗi, chuyển kiểu và cách đóng gói thao tác trong hàm. Luyện tập bằng các hàm chuyển đổi và tính toán đơn giản.",
                    "learning_objectives": ["Nhận biết kiểu dữ liệu cơ bản.", "Viết hàm có tham số và giá trị trả về.", "Chia bài toán thành các bước có thể kiểm thử."],
                    "challenge": "Viết các hàm tính tổng hóa đơn, tiền tip và tổng tiền cho mỗi người từ dữ liệu đầu vào.",
                    "tips": "Đặt tên hàm mô tả hành động, kiểm tra đầu vào và ưu tiên hàm nhỏ có một nhiệm vụ."
                },
                {
                    "title": "Điều kiện, vòng lặp và cấu trúc dữ liệu",
                    "duration_minutes": 50,
                    "content": "Dùng if/elif/else, for/while, list và dictionary để biểu diễn dữ liệu. Thực hành duyệt và cập nhật tập dữ liệu nhỏ.",
                    "learning_objectives": ["Chọn vòng lặp phù hợp với bài toán.", "Thêm, tìm và cập nhật phần tử trong list/dictionary.", "Xử lý trường hợp danh sách rỗng hoặc dữ liệu không hợp lệ."],
                    "challenge": "Xây dựng bộ đếm tần suất từ trong một đoạn văn và hiển thị các từ phổ biến nhất.",
                    "tips": "Dùng dictionary cho tra cứu theo khóa; thêm điều kiện dừng rõ ràng cho vòng lặp while."
                },
                {
                    "title": "Kiểm thử, xử lý lỗi và dự án dòng lệnh",
                    "duration_minutes": 60,
                    "content": "Đọc traceback, xử lý lỗi dự kiến, tổ chức chương trình thành hàm và kiểm thử bằng unittest. Hoàn thiện ứng dụng dòng lệnh có đọc/ghi tệp.",
                    "learning_objectives": ["Tìm vị trí lỗi từ traceback.", "Viết kiểm thử cho các trường hợp thường gặp.", "Đọc và ghi dữ liệu văn bản hoặc JSON an toàn."],
                    "challenge": "Tạo ứng dụng quản lý việc cần làm có thao tác thêm, hoàn thành, lọc và lưu dữ liệu.",
                    "tips": "Chỉ bắt những ngoại lệ có thể xử lý; không che lỗi bằng except tổng quát."
                }
            ]
        },
        {
            "title": "SQL và thiết kế cơ sở dữ liệu quan hệ",
            "slug": "sql-thiet-ke-co-so-du-lieu-quan-he",
            "description": "Học cách mô hình hóa dữ liệu quan hệ, truy vấn SQL, kết hợp bảng và áp dụng ràng buộc để xây dựng nền tảng dữ liệu đáng tin cậy.",
            "level": "beginner",
            "category_name": "Backend",
            "cover_image": "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80",
            "prerequisites": "Không yêu cầu biết SQL; nên quen với khái niệm bảng và dữ liệu dạng danh sách.",
            "learning_outcomes": [
                "Thiết kế bảng, khóa chính và quan hệ giữa các thực thể.",
                "Truy vấn, lọc, nhóm và kết hợp dữ liệu bằng SQL.",
                "Dùng ràng buộc và giao dịch để bảo vệ tính toàn vẹn dữ liệu.",
                "Nhận diện truy vấn cần chỉ mục và tránh các lỗi phổ biến."
            ],
            "capstone_project": "Thiết kế cơ sở dữ liệu cho thư viện nhỏ, nhập dữ liệu mẫu và tạo truy vấn báo cáo sách đang mượn, người đọc và lịch sử mượn.",
            "sources": [
                {"name": "freeCodeCamp - Relational Database", "url": "https://www.freecodecamp.org/learn/relational-database/", "note": "Bài học SQL và dự án cơ sở dữ liệu thực hành."},
                {"name": "PostgreSQL - Tutorial", "url": "https://www.postgresql.org/docs/current/tutorial.html", "note": "Tài liệu chính thức về SQL và PostgreSQL."}
            ],
            "lessons": [
                {
                    "title": "Mô hình quan hệ, bảng và ràng buộc",
                    "duration_minutes": 45,
                    "content": "Xác định thực thể, thuộc tính, khóa chính và khóa ngoại. Tìm hiểu ràng buộc NOT NULL, UNIQUE và quan hệ một-nhiều qua ví dụ quản lý thư viện.",
                    "learning_objectives": ["Phân biệt khóa chính và khóa ngoại.", "Mô hình hóa quan hệ một-nhiều.", "Chọn ràng buộc giúp dữ liệu nhất quán."],
                    "challenge": "Thiết kế các bảng sách, độc giả và lượt mượn; chỉ rõ khóa và ràng buộc cần thiết.",
                    "tips": "Tránh lưu nhiều giá trị trong một cột; dùng khóa ngoại để biểu diễn quan hệ thay vì ghép chuỗi."
                },
                {
                    "title": "SELECT, lọc, nhóm và JOIN",
                    "duration_minutes": 55,
                    "content": "Thực hành SELECT, WHERE, ORDER BY, GROUP BY, HAVING và JOIN. Đọc kết quả truy vấn theo từng bước và chọn phép JOIN theo quan hệ dữ liệu.",
                    "learning_objectives": ["Lọc và sắp xếp bản ghi.", "Tổng hợp dữ liệu với GROUP BY.", "Kết hợp các bảng và lý giải kết quả JOIN."],
                    "challenge": "Tạo báo cáo số lượt mượn theo độc giả, bao gồm cả độc giả chưa từng mượn sách.",
                    "tips": "Viết truy vấn từ bảng gốc trước, sau đó thêm JOIN và bộ lọc; kiểm tra trùng dòng khi nối quan hệ một-nhiều."
                },
                {
                    "title": "Giao dịch, chỉ mục và dự án thư viện",
                    "duration_minutes": 60,
                    "content": "Tìm hiểu giao dịch và tính toàn vẹn khi nhiều thao tác cần thành công cùng nhau. Quan sát cách chỉ mục hỗ trợ truy vấn và hoàn thiện bộ báo cáo dữ liệu.",
                    "learning_objectives": ["Giải thích mục đích của transaction.", "Nhận diện cột phù hợp để đánh chỉ mục.", "Kiểm tra tính đúng đắn của báo cáo SQL."],
                    "challenge": "Hoàn thiện schema và truy vấn cho dự án thư viện; thêm giao dịch mượn/trả và báo cáo sách quá hạn.",
                    "tips": "Chỉ thêm chỉ mục theo truy vấn thực tế vì chỉ mục cũng làm tăng chi phí ghi và lưu trữ."
                }
            ]
        }
    ]

    defaults.extend(ADDITIONAL_COURSES)

    legacy_details = {
        "full-stack": {
            "prerequisites": "Không yêu cầu kinh nghiệm; cần trình duyệt và trình soạn thảo mã.",
            "learning_outcomes": ["Tạo trang có cấu trúc HTML semantic.", "Tổ chức giao diện responsive.", "Kết hợp HTML, CSS và JavaScript trong một website."],
            "capstone_project": "Xây dựng website portfolio cá nhân responsive với các phần giới thiệu, dự án và liên hệ.",
            "sources": [
                {"name": "MDN Web Docs - Learn web development", "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development", "note": "Tài liệu nền tảng web và accessibility."},
                {"name": "freeCodeCamp - Responsive Web Design", "url": "https://www.freecodecamp.org/learn/2022/responsive-web-design/", "note": "Bài học và dự án thực hành giao diện."}
            ],
            "lesson_details": [
                {
                    "learning_objectives": ["Phân biệt cấu trúc HTML với cách trình bày CSS.", "Chọn thẻ semantic cho nội dung.", "Tạo biểu mẫu có label."],
                    "challenge": "Tạo trang hồ sơ cá nhân bằng các thẻ HTML semantic.",
                    "tips": "Kiểm tra thứ tự heading và khả năng sử dụng biểu mẫu bằng bàn phím."
                }
            ]
        },
        "fastapi-microservices-masterclass": {
            "prerequisites": "Biết Python căn bản, HTTP và cú pháp SQL cơ bản.",
            "learning_outcomes": ["Thiết kế REST API bằng FastAPI.", "Quản lý xác thực và phụ thuộc.", "Kết nối database và cache.", "Kiểm thử và triển khai dịch vụ."],
            "capstone_project": "Xây dựng API quản lý tài nguyên có xác thực, database, cache và kiểm thử.",
            "sources": [
                {"name": "FastAPI Documentation", "url": "https://fastapi.tiangolo.com/", "note": "Tài liệu chính thức và hướng dẫn thực hành."},
                {"name": "SQLAlchemy 2.0 Documentation", "url": "https://docs.sqlalchemy.org/en/20/", "note": "Tài liệu chính thức về ORM và database."}
            ],
            "lesson_details": [
                {"learning_objectives": ["Dùng Depends để quản lý dependency.", "Khởi tạo và giải phóng tài nguyên trong lifespan."], "challenge": "Tạo dependency dùng chung cho cấu hình và xác thực.", "tips": "Dùng lifespan cho tài nguyên vòng đời ứng dụng."},
                {"learning_objectives": ["Tạo session database theo request.", "Nhận diện truy vấn N+1."], "challenge": "Viết endpoint async có kiểm thử database.", "tips": "Đóng session trong mọi luồng xử lý."},
                {"learning_objectives": ["Áp dụng cache-aside.", "Giới hạn tần suất request."], "challenge": "Thêm TTL cache cho endpoint đọc dữ liệu.", "tips": "Đặt TTL và theo dõi cache invalidation."}
            ]
        },
        "react-19-nextjs-thuc-chien": {
            "prerequisites": "Biết HTML, CSS, JavaScript và ES modules cơ bản.",
            "learning_outcomes": ["Xây dựng UI theo component.", "Quản lý state và tương tác.", "Tối ưu trải nghiệm responsive.", "Tách trách nhiệm client/server phù hợp."],
            "capstone_project": "Tạo ứng dụng React có điều hướng, biểu mẫu và giao diện responsive.",
            "sources": [
                {"name": "React Documentation", "url": "https://react.dev/learn", "note": "Hướng dẫn chính thức về component, state và hooks."},
                {"name": "MDN Web Docs - JavaScript", "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting", "note": "Tài liệu tham khảo JavaScript phía trình duyệt."}
            ],
            "lesson_details": [
                {"learning_objectives": ["Tạo component và truyền props.", "Quản lý state bằng hooks.", "Xử lý sự kiện trong giao diện."], "challenge": "Tạo giao diện danh sách có thêm, lọc và cập nhật mục.", "tips": "Giữ component nhỏ và state gần nơi sử dụng."},
                {"learning_objectives": ["Nhận diện render không cần thiết.", "Áp dụng bố cục responsive."], "challenge": "Tối ưu một trang danh sách cho mobile và desktop.", "tips": "Đo hiệu năng trước khi thêm memoization."}
            ]
        },
        "devops-docker-k8s-cicd": {
            "prerequisites": "Biết sử dụng terminal, Git và kiến thức cơ bản về ứng dụng web.",
            "learning_outcomes": ["Đóng gói ứng dụng bằng Docker.", "Triển khai workload Kubernetes.", "Tự động hóa kiểm thử và triển khai.", "Quản lý cấu hình và tài nguyên dịch vụ."],
            "capstone_project": "Đóng gói ứng dụng mẫu và triển khai qua pipeline CI/CD với cấu hình có thể kiểm tra.",
            "sources": [
                {"name": "Docker Docs - Get started", "url": "https://docs.docker.com/get-started/", "note": "Tài liệu chính thức về container và image."},
                {"name": "Kubernetes Documentation", "url": "https://kubernetes.io/docs/home/", "note": "Tài liệu chính thức về workload và triển khai."}
            ],
            "lesson_details": [
                {"learning_objectives": ["Viết Dockerfile nhiều giai đoạn.", "Tách build environment khỏi runtime image."], "challenge": "Đóng gói một ứng dụng mẫu thành image nhỏ gọn.", "tips": "Dùng image nền đáng tin cậy và không đưa secret vào image."},
                {"learning_objectives": ["Tạo Deployment và Service.", "Đọc trạng thái rollout và tài nguyên."], "challenge": "Triển khai ứng dụng có health check và cấu hình tài nguyên.", "tips": "Khai báo requests/limits và kiểm tra readiness trước khi mở traffic."}
            ]
        }
    }

    existing_courses = db.query(Course).options(selectinload(Course.lessons)).all()
    courses_by_slug = {course.slug: course for course in existing_courses}
    courses_by_title = {course.title.strip().lower(): course for course in existing_courses}

    for d in defaults:
        d.update(legacy_details.get(d["slug"], {}))
        existing_course = courses_by_slug.get(d["slug"]) or courses_by_title.get(d["title"].strip().lower())

        if existing_course:
            if not existing_course.prerequisites:
                existing_course.prerequisites = d.get("prerequisites", "")
            if not existing_course.learning_outcomes:
                existing_course.learning_outcomes = d.get("learning_outcomes", [])
            if not existing_course.capstone_project:
                existing_course.capstone_project = d.get("capstone_project")
            if not existing_course.sources:
                existing_course.sources = d.get("sources", [])
            saved_lessons = sorted(existing_course.lessons, key=lambda lesson: lesson.order_index)
            for idx, lesson in enumerate(saved_lessons):
                lesson_metadata = d.get("lesson_details", [])
                if idx < len(lesson_metadata):
                    details = lesson_metadata[idx]
                    if not lesson.learning_objectives:
                        lesson.learning_objectives = details.get("learning_objectives", [])
                    if not lesson.challenge:
                        lesson.challenge = details.get("challenge")
                    if not lesson.tips:
                        lesson.tips = details.get("tips")
            course = existing_course
        else:
            cat = db.query(Category).filter(Category.name.ilike(d["category_name"])).first()
            if not cat:
                cat = Category(name=d["category_name"], slug=slugify(d["category_name"]) or "chuyen-muc")
                db.add(cat)
                db.flush()

            course = Course(
                title=d["title"],
                slug=d["slug"],
                description=d["description"],
                level=d["level"],
                prerequisites=d.get("prerequisites", ""),
                learning_outcomes=d.get("learning_outcomes", []),
                capstone_project=d.get("capstone_project"),
                sources=d.get("sources", []),
                category_id=cat.id if cat else None,
                cover_image=d["cover_image"],
                instructor_id=admin_user.id,
                status="published"
            )
            db.add(course)
            db.flush()

        existing_lesson_slugs = {l.slug for l in course.lessons}
        existing_lesson_titles = {l.title.strip().lower() for l in course.lessons}
        for idx, l in enumerate(d["lessons"]):
            lesson_slug = f"{course.slug}-bai-{idx+1}"
            if lesson_slug in existing_lesson_slugs or l["title"].strip().lower() in existing_lesson_titles:
                continue
            lesson_metadata = d.get("lesson_details", [])
            details = lesson_metadata[idx] if idx < len(lesson_metadata) else {}
            lesson = CourseLesson(
                course_id=course.id,
                title=l["title"],
                slug=lesson_slug,
                content=l["content"],
                video_url=l.get("video_url"),
                duration_minutes=l["duration_minutes"],
                order_index=idx,
                learning_objectives=l.get("learning_objectives", details.get("learning_objectives", [])),
                challenge=l.get("challenge", details.get("challenge")),
                tips=l.get("tips", details.get("tips"))
            )
            db.add(lesson)

    db.commit()


@router.get("", response_model=List[CourseResponse])
def get_courses(
    level: Optional[str] = None,
    category_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    """
    List courses in Learning Hub with enrollment status, lessons and completion progress.
    """
    try:
        ensure_default_courses_seeded(db)
    except Exception as seed_err:
        print(f"Course auto-seed error (non-fatal): {seed_err}")

    query = db.query(Course).filter(Course.status == "published")
    if level:
        query = query.filter(Course.level == level.lower())
    if category_id:
        query = query.filter(Course.category_id == category_id)

    courses = query.order_by(Course.id.asc()).all()
    results = []

    # Pre-fetch enrollment counts across all courses
    enrolled_counts = dict(
        db.query(CourseEnrollment.course_id, func.count(CourseEnrollment.id))
        .group_by(CourseEnrollment.course_id)
        .all()
    )

    effective_user = current_user

    # Pre-fetch current user enrollment & progress in a single batch
    user_enrolled_courses = set()
    user_completed_counts = {}
    user_completed_lesson_ids = set()
    if effective_user:
        user_enrolled_courses = {
            r[0] for r in
            db.query(CourseEnrollment.course_id)
            .filter(CourseEnrollment.user_id == effective_user.id)
            .all()
        }
        user_completed_counts = dict(
            db.query(CourseLessonProgress.course_id, func.count(CourseLessonProgress.id))
            .filter(
                CourseLessonProgress.user_id == effective_user.id,
                CourseLessonProgress.is_completed == True
            )
            .group_by(CourseLessonProgress.course_id)
            .all()
        )
        user_completed_lesson_ids = {
            r[0] for r in
            db.query(CourseLessonProgress.lesson_id)
            .filter(
                CourseLessonProgress.user_id == effective_user.id,
                CourseLessonProgress.is_completed == True
            )
            .all()
        }

    for c in courses:
        total_lessons = len(c.lessons)
        enrolled_count = enrolled_counts.get(c.id, 0)
        is_enrolled = c.id in user_enrolled_courses
        is_privileged = bool(effective_user and (
            effective_user.id == c.instructor_id or
            effective_user.is_superuser or
            any(role.name in ["admin", "moderator"] for role in effective_user.roles)
        ))
        completed_count = user_completed_counts.get(c.id, 0) if is_enrolled else 0
        progress_pct = round((completed_count / total_lessons * 100), 1) if (is_enrolled and total_lessons > 0) else 0.0

        lesson_responses = [
            LessonResponse(
                id=l.id,
                course_id=l.course_id,
                title=l.title,
                slug=l.slug,
                description=l.description,
                content=l.content or "",
                video_url=l.video_url,
                duration_minutes=l.duration_minutes,
                order_index=l.order_index,
                learning_objectives=l.learning_objectives or [],
                challenge=l.challenge,
                tips=l.tips,
                is_completed=l.id in user_completed_lesson_ids
            )
            for l in c.lessons
        ] if is_enrolled or is_privileged else []

        results.append(CourseResponse(
            id=c.id,
            title=c.title,
            slug=c.slug,
            description=c.description,
            prerequisites=c.prerequisites or "",
            learning_outcomes=c.learning_outcomes or [],
            capstone_project=c.capstone_project if is_enrolled or is_privileged else None,
            sources=(c.sources or []) if is_privileged else [],
            level=c.level,
            cover_image=c.cover_image,
            instructor_name=c.instructor.name if c.instructor else "Giảng viên IT Blog",
            category_name=c.category.name if c.category else "Chung",
            total_lessons=total_lessons,
            enrolled_students=enrolled_count,
            user_progress_percent=progress_pct,
            is_enrolled=is_enrolled,
            lessons=lesson_responses,
            created_at=c.created_at
        ))

    return results


@router.get("/{id_or_slug}", response_model=CourseDetailResponse)
def get_course_detail(
    id_or_slug: str,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    """
    Get course details with lessons syllabus and student progress.
    """
    if id_or_slug.isdigit():
        course = db.query(Course).filter(Course.id == int(id_or_slug)).first()
    else:
        course = db.query(Course).filter(Course.slug == id_or_slug).first()

    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Khóa học không tồn tại")

    is_privileged = current_user and (
        current_user.id == course.instructor_id or
        current_user.is_superuser or
        any(r.name in ["admin", "moderator"] for r in current_user.roles)
    )
    if course.status != "published" and not is_privileged:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Khóa học không tồn tại")

    effective_user = current_user

    completed_lesson_ids = set()
    is_enrolled = False
    if effective_user:
        enr = db.query(CourseEnrollment).filter(
            CourseEnrollment.course_id == course.id,
            CourseEnrollment.user_id == effective_user.id
        ).first()
        is_enrolled = enr is not None
        if is_enrolled:
            completed_records = db.query(CourseLessonProgress.lesson_id).filter(
                CourseLessonProgress.course_id == course.id,
                CourseLessonProgress.user_id == effective_user.id,
                CourseLessonProgress.is_completed == True
            ).all()
            completed_lesson_ids = {r[0] for r in completed_records}

    lesson_responses = []
    if is_enrolled or is_privileged:
        for l in course.lessons:
            lesson_responses.append(LessonResponse(
                id=l.id,
                course_id=l.course_id,
                title=l.title,
                slug=l.slug,
                description=l.description,
                content=l.content,
                video_url=l.video_url,
                duration_minutes=l.duration_minutes,
                order_index=l.order_index,
                learning_objectives=l.learning_objectives or [],
                challenge=l.challenge,
                tips=l.tips,
                is_completed=l.id in completed_lesson_ids
            ))

    total = len(course.lessons)
    completed = len(completed_lesson_ids)
    progress_pct = round((completed / total * 100), 1) if total > 0 else 0.0
    enrolled_count = db.query(CourseEnrollment).filter(CourseEnrollment.course_id == course.id).count()

    return CourseDetailResponse(
        id=course.id,
        title=course.title,
        slug=course.slug,
        description=course.description,
        prerequisites=course.prerequisites or "",
        learning_outcomes=course.learning_outcomes or [],
        capstone_project=course.capstone_project if is_enrolled or is_privileged else None,
        sources=(course.sources or []) if is_privileged else [],
        level=course.level,
        cover_image=course.cover_image,
        instructor_name=course.instructor.name if course.instructor else "Giảng viên IT Blog",
        category_name=course.category.name if course.category else "Chung",
        lessons=lesson_responses,
        total_lessons=total,
        completed_lessons=completed,
        enrolled_students=enrolled_count,
        user_progress_percent=progress_pct,
        is_enrolled=is_enrolled,
        created_at=course.created_at
    )


@router.post("", response_model=CourseDetailResponse, status_code=status.HTTP_201_CREATED)
def create_course(
    data: CourseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Create a new course with lessons.
    Chỉ Quản trị viên (Admin) mới có quyền tạo khóa học mới.
    """
    is_admin = current_user.is_superuser or any(r.name in ["admin", "moderator"] for r in current_user.roles)
    if not is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Chỉ Quản trị viên (Admin) mới có quyền tạo khóa học mới."
        )

    clean_title = data.title.strip() if data.title else ""
    if not clean_title:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tiêu đề khóa học không được để trống."
        )

    clean_desc = data.description.strip() if data.description else ""
    if not clean_desc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mô tả khóa học không được để trống."
        )

    clean_level = data.level.lower().strip() if data.level else "beginner"
    if clean_level not in {"beginner", "intermediate", "advanced"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cấp độ khóa học không hợp lệ. Cho phép: beginner, intermediate, advanced."
        )

    category_id = data.category_id
    if not category_id and data.category_name:
        cat_name = data.category_name.strip()
        cat = db.query(Category).filter(Category.name.ilike(cat_name)).first()
        if not cat:
            cat = Category(name=cat_name, slug=slugify(cat_name) or "chuyen-muc")
            db.add(cat)
            db.flush()
        category_id = cat.id
    elif category_id:
        cat = db.query(Category).filter(Category.id == category_id).first()
        if not cat:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Chuyên mục được chỉ định không tồn tại."
            )

    if data.lessons:
        for idx, l in enumerate(data.lessons):
            clean_lesson_title = l.title.strip() if l.title else ""
            if not clean_lesson_title:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Tiêu đề bài học thứ {idx + 1} không được để trống."
                )

    base_slug = slugify(clean_title) or "khoa-hoc"
    slug = base_slug
    counter = 1
    while db.query(Course).filter(Course.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    course = Course(
        title=clean_title,
        slug=slug,
        description=clean_desc,
        prerequisites=data.prerequisites or "",
        learning_outcomes=data.learning_outcomes,
        capstone_project=data.capstone_project,
        sources=[source.model_dump(mode="json") for source in data.sources],
        category_id=category_id,
        level=clean_level,
        cover_image=data.cover_image,
        instructor_id=current_user.id,
        status="published"
    )
    db.add(course)
    db.flush()

    if data.lessons:
        for idx, l in enumerate(data.lessons):
            lesson = CourseLesson(
                course_id=course.id,
                title=l.title.strip(),
                slug=f"{slug}-bai-{idx+1}",
                description=l.description,
                content=l.content or "",
                video_url=l.video_url,
                duration_minutes=l.duration_minutes,
                order_index=l.order_index if l.order_index is not None else idx,
                learning_objectives=l.learning_objectives,
                challenge=l.challenge,
                tips=l.tips
            )
            db.add(lesson)

    db.commit()
    db.refresh(course)

    lessons_res = [
        LessonResponse(
            id=l.id,
            course_id=l.course_id,
            title=l.title,
            slug=l.slug,
            description=l.description,
            content=l.content,
            video_url=l.video_url,
            duration_minutes=l.duration_minutes,
            order_index=l.order_index,
            learning_objectives=l.learning_objectives or [],
            challenge=l.challenge,
            tips=l.tips,
            is_completed=False
        )
        for l in course.lessons
    ]

    return CourseDetailResponse(
        id=course.id,
        title=course.title,
        slug=course.slug,
        description=course.description,
        prerequisites=course.prerequisites or "",
        learning_outcomes=course.learning_outcomes or [],
        capstone_project=course.capstone_project,
        sources=course.sources or [],
        level=course.level,
        cover_image=course.cover_image,
        instructor_name=current_user.name,
        category_name=course.category.name if course.category else (data.category_name or "Chung"),
        lessons=lessons_res,
        total_lessons=len(lessons_res),
        completed_lessons=0,
        enrolled_students=0,
        user_progress_percent=0.0,
        is_enrolled=False,
        created_at=course.created_at
    )


@router.put("/{id}", response_model=CourseDetailResponse)
def update_course(
    id: int,
    data: CourseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Update course details and synchronize its curriculum lessons.
    Instructor or admin/moderator can update.
    """
    course = db.query(Course).filter(Course.id == id).first()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Khóa học không tồn tại")

    is_admin = current_user.is_superuser or any(r.name in ["admin", "moderator"] for r in current_user.roles)
    if not is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Chỉ Quản trị viên (Admin) mới có quyền chỉnh sửa khóa học."
        )

    if data.title is not None:
        clean_title = data.title.strip()
        if not clean_title:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Tiêu đề khóa học không được để trống.")
        course.title = clean_title

    if data.description is not None:
        clean_desc = data.description.strip()
        if not clean_desc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Mô tả khóa học không được để trống.")
        course.description = clean_desc

    if data.level is not None:
        clean_level = data.level.lower().strip()
        if clean_level not in {"beginner", "intermediate", "advanced"}:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cấp độ khóa học không hợp lệ.")
        course.level = clean_level

    if data.cover_image is not None:
        course.cover_image = data.cover_image

    if data.prerequisites is not None:
        course.prerequisites = data.prerequisites.strip()
    if data.learning_outcomes is not None:
        course.learning_outcomes = data.learning_outcomes
    if data.capstone_project is not None:
        course.capstone_project = data.capstone_project.strip()
    if data.sources is not None:
        course.sources = [source.model_dump(mode="json") for source in data.sources]

    if data.status is not None:
        course.status = data.status

    if data.category_id is not None:
        if data.category_id > 0:
            cat = db.query(Category).filter(Category.id == data.category_id).first()
            if cat:
                course.category_id = cat.id
        else:
            course.category_id = None
    elif data.category_name is not None:
        cat_name = data.category_name.strip()
        if cat_name:
            cat = db.query(Category).filter(Category.name.ilike(cat_name)).first()
            if not cat:
                cat = Category(name=cat_name, slug=slugify(cat_name) or "chuyen-muc")
                db.add(cat)
                db.flush()
            course.category_id = cat.id

    # Synchronize lessons if provided
    if data.lessons is not None:
        for idx, l_item in enumerate(data.lessons):
            if not l_item.title or not l_item.title.strip():
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Tiêu đề bài học thứ {idx + 1} không được để trống."
                )

        existing_lessons = {l.id: l for l in course.lessons}
        kept_lesson_ids = set()

        for idx, l_data in enumerate(data.lessons):
            clean_l_title = l_data.title.strip()
            clean_duration = l_data.duration_minutes if l_data.duration_minutes and l_data.duration_minutes > 0 else 15
            clean_order = l_data.order_index if l_data.order_index is not None else idx
            clean_video = l_data.video_url.strip() if l_data.video_url else None
            clean_content = l_data.content if l_data.content is not None else ""
            clean_desc = l_data.description.strip() if l_data.description else None

            if l_data.id and l_data.id in existing_lessons:
                # Update existing lesson
                lesson = existing_lessons[l_data.id]
                lesson.title = clean_l_title
                lesson.duration_minutes = clean_duration
                lesson.order_index = clean_order
                lesson.video_url = clean_video
                lesson.content = clean_content
                lesson.description = clean_desc
                if l_data.learning_objectives is not None:
                    lesson.learning_objectives = l_data.learning_objectives
                lesson.challenge = l_data.challenge
                lesson.tips = l_data.tips
                kept_lesson_ids.add(lesson.id)
            else:
                # Add new lesson
                lesson_slug = f"{course.slug}-bai-{int(datetime.now(timezone.utc).timestamp())}-{idx+1}"
                new_lesson = CourseLesson(
                    course_id=course.id,
                    title=clean_l_title,
                    slug=lesson_slug,
                    description=clean_desc,
                    content=clean_content,
                    video_url=clean_video,
                    duration_minutes=clean_duration,
                    order_index=clean_order,
                    learning_objectives=l_data.learning_objectives or [],
                    challenge=l_data.challenge,
                    tips=l_data.tips
                )
                db.add(new_lesson)

        # Remove deleted lessons and their user progress
        for lesson_id, lesson in existing_lessons.items():
            if lesson_id not in kept_lesson_ids:
                db.query(CourseLessonProgress).filter(
                    CourseLessonProgress.course_id == course.id,
                    CourseLessonProgress.lesson_id == lesson_id
                ).delete(synchronize_session=False)
                db.delete(lesson)

    db.commit()
    db.refresh(course)

    # Determine completion and enrollment for current user
    completed_lesson_ids = set()
    is_enrolled = False
    enr = db.query(CourseEnrollment).filter(
        CourseEnrollment.course_id == course.id,
        CourseEnrollment.user_id == current_user.id
    ).first()
    is_enrolled = enr is not None
    if is_enrolled:
        completed_records = db.query(CourseLessonProgress.lesson_id).filter(
            CourseLessonProgress.course_id == course.id,
            CourseLessonProgress.user_id == current_user.id,
            CourseLessonProgress.is_completed == True
        ).all()
        completed_lesson_ids = {r[0] for r in completed_records}

    lesson_responses = [
        LessonResponse(
            id=l.id,
            course_id=l.course_id,
            title=l.title,
            slug=l.slug,
            description=l.description,
            content=l.content,
            video_url=l.video_url,
            duration_minutes=l.duration_minutes,
            order_index=l.order_index,
            learning_objectives=l.learning_objectives or [],
            challenge=l.challenge,
            tips=l.tips,
            is_completed=l.id in completed_lesson_ids
        )
        for l in course.lessons
    ]

    total = len(lesson_responses)
    completed = len(completed_lesson_ids)
    progress_pct = round((completed / total * 100), 1) if total > 0 else 0.0
    enrolled_count = db.query(CourseEnrollment).filter(CourseEnrollment.course_id == course.id).count()

    return CourseDetailResponse(
        id=course.id,
        title=course.title,
        slug=course.slug,
        description=course.description,
        prerequisites=course.prerequisites or "",
        learning_outcomes=course.learning_outcomes or [],
        capstone_project=course.capstone_project,
        sources=course.sources or [],
        level=course.level,
        cover_image=course.cover_image,
        instructor_name=course.instructor.name if course.instructor else current_user.name,
        category_name=course.category.name if course.category else "Chung",
        lessons=lesson_responses,
        total_lessons=total,
        completed_lessons=completed,
        enrolled_students=enrolled_count,
        user_progress_percent=progress_pct,
        is_enrolled=is_enrolled,
        created_at=course.created_at
    )


@router.post("/{id}/enroll", response_model=EnrollmentResponse, status_code=status.HTTP_201_CREATED)
def enroll_course(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Enroll into an IT course.
    """
    course = db.query(Course).filter(Course.id == id).first()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Khóa học không tồn tại")

    user_id = current_user.id

    existing = db.query(CourseEnrollment).filter(
        CourseEnrollment.course_id == id,
        CourseEnrollment.user_id == user_id
    ).first()

    if not existing:
        existing = CourseEnrollment(
            user_id=user_id,
            course_id=id,
            status="enrolled",
            enrolled_at=datetime.now(timezone.utc)
        )
        db.add(existing)
        db.commit()
        db.refresh(existing)

    return EnrollmentResponse(
        course_id=existing.course_id,
        status=existing.status,
        enrolled_at=existing.enrolled_at
    )


@router.post("/{id}/lessons/{lesson_id}/complete", response_model=LessonProgressToggle)
@router.post("/{id}/lessons/{lesson_id}/toggle", response_model=LessonProgressToggle)
def complete_lesson(
    id: int,
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Toggle completed status of a lesson for current enrolled student.
    """
    lesson = db.query(CourseLesson).filter(CourseLesson.id == lesson_id, CourseLesson.course_id == id).first()
    if not lesson:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bài học không tồn tại trong khóa học")

    user_id = current_user.id
    enrollment = db.query(CourseEnrollment).filter(
        CourseEnrollment.course_id == id,
        CourseEnrollment.user_id == user_id
    ).first()
    if not enrollment:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Bạn cần đăng ký khóa học trước khi cập nhật tiến độ."
        )

    progress = db.query(CourseLessonProgress).filter(
        CourseLessonProgress.course_id == id,
        CourseLessonProgress.lesson_id == lesson_id,
        CourseLessonProgress.user_id == user_id
    ).first()

    if progress:
        progress.is_completed = not progress.is_completed
        progress.completed_at = datetime.now(timezone.utc) if progress.is_completed else None
        new_status = progress.is_completed
    else:
        progress = CourseLessonProgress(
            user_id=user_id,
            course_id=id,
            lesson_id=lesson_id,
            is_completed=True,
            completed_at=datetime.now(timezone.utc)
        )
        db.add(progress)
        new_status = True

    db.commit()

    total = db.query(CourseLesson).filter(CourseLesson.course_id == id).count()
    completed = db.query(CourseLessonProgress).filter(
        CourseLessonProgress.course_id == id,
        CourseLessonProgress.user_id == user_id,
        CourseLessonProgress.is_completed == True
    ).count()
    pct = round((completed / total * 100), 1) if total > 0 else 0.0

    if total > 0:
        if completed == total:
            enrollment.status = "completed"
            enrollment.completed_at = datetime.now(timezone.utc)
        else:
            enrollment.status = "enrolled"
            enrollment.completed_at = None
        db.commit()

    return LessonProgressToggle(
        lesson_id=lesson_id,
        is_completed=new_status,
        completed_lessons=completed,
        total_lessons=total,
        progress_percent=pct
    )


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_course(
    id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Delete a course. Instructor or admin/moderator can delete.
    """
    course = db.query(Course).filter(Course.id == id).first()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Khóa học không tồn tại")

    is_admin = current_user.is_superuser or any(r.name in ["admin", "moderator"] for r in current_user.roles)
    if not is_admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Chỉ Quản trị viên (Admin) mới có quyền xóa khóa học.")

    db.query(CourseLessonProgress).filter(CourseLessonProgress.course_id == id).delete(synchronize_session=False)
    db.query(CourseEnrollment).filter(CourseEnrollment.course_id == id).delete(synchronize_session=False)
    db.query(QuizQuestion).filter(QuizQuestion.course_id == id).update({"course_id": None}, synchronize_session=False)
    db.delete(course)
    db.commit()
    return None


@router.patch("/lessons/{lesson_id}")
def update_single_lesson(
    lesson_id: int,
    data: LessonPatchRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Cập nhật nhanh thông tin bài học (video_url, tiêu đề, nội dung, thời lượng).
    Chỉ Quản trị viên (Admin) mới có quyền cập nhật bài học.
    """
    is_admin = current_user.is_superuser or any(r.name in ["admin", "moderator"] for r in current_user.roles)
    if not is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Chỉ Quản trị viên (Admin) mới có quyền cập nhật bài học."
        )

    lesson = db.query(CourseLesson).filter(CourseLesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Bài học không tồn tại.")

    if data.video_url is not None:
        lesson.video_url = data.video_url.strip() if data.video_url else None
    if data.title is not None and data.title.strip():
        lesson.title = data.title.strip()
    if data.content is not None:
        lesson.content = data.content
    if data.duration_minutes is not None and data.duration_minutes > 0:
        lesson.duration_minutes = data.duration_minutes
    if data.learning_objectives is not None:
        lesson.learning_objectives = data.learning_objectives
    if data.challenge is not None:
        lesson.challenge = data.challenge
    if data.tips is not None:
        lesson.tips = data.tips

    db.commit()
    db.refresh(lesson)
    return {
        "ok": True,
        "lesson_id": lesson.id,
        "title": lesson.title,
        "video_url": lesson.video_url,
        "duration_minutes": lesson.duration_minutes
    }

