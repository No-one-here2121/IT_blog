export const INITIAL_COURSES = [
  {
    id: 1,
    title: "Full stack",
    slug: "full-stack",
    description: "Lộ trình từ con số 0 giúp bạn làm chủ HTML5, CSS3, JavaScript ES6+, React, Node.js/Express và PostgreSQL để tự tay xây dựng ứng dụng Web Full-Stack hoàn chỉnh.",
    level: "beginner",
    cover_image: "https://th.bing.com/th/id/OIP.rM8t0CGxBDN6eaJGgJyJwAHaEc?w=262&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
    instructor_name: "Quản Trị Viên IT Blog",
    category_name: "Fullstack",
    total_lessons: 6,
    enrolled_students: 128,
    is_enrolled: false,
    user_progress_percent: 0,
    lessons: [
      { id: 1, slug: "full-stack-bai-1", title: "HTML", duration_minutes: 25, video_url: "https://www.youtube.com/watch?v=S0SAw6FZeCU", is_completed: false },
      { id: 102, slug: "full-stack-bai-2", title: "Bài 2: CSS3, Flexbox & Grid Layout hiện đại", duration_minutes: 35, video_url: "https://www.youtube.com/watch?v=JJSoEo8JSnc", is_completed: false },
      { id: 103, slug: "full-stack-bai-3", title: "Bài 3: JavaScript ES6+, DOM & Async/Await", duration_minutes: 45, video_url: "https://www.youtube.com/watch?v=W6NZfCO5SIk", is_completed: false },
      { id: 104, slug: "full-stack-bai-4", title: "Bài 4: React Cơ bản: Component, Props & Hooks", duration_minutes: 40, video_url: "https://www.youtube.com/watch?v=SqcY0GlETPk", is_completed: false },
      { id: 105, slug: "full-stack-bai-5", title: "Bài 5: Backend REST API với Node.js & Express", duration_minutes: 40, video_url: "https://www.youtube.com/watch?v=Oe421EPjeBE", is_completed: false },
      { id: 106, slug: "full-stack-bai-6", title: "Bài 6: Kết nối PostgreSQL & Triển khai Fullstack App", duration_minutes: 35, video_url: "https://www.youtube.com/watch?v=qw--VYLpxG4", is_completed: false }
    ]
  },
  {
    id: 2,
    title: "Khóa học FastAPI & Microservices Masterclass 2026",
    slug: "fastapi-microservices-masterclass",
    description: "Xây dựng hệ thống RESTful API chuẩn Enterprise, tích hợp xác thực JWT, Redis Caching, PostgreSQL ORM SQLAlchemy 2.0, Pytest và Docker.",
    level: "intermediate",
    cover_image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80",
    instructor_name: "Nguyễn Văn Tuấn (Tech Lead)",
    category_name: "Backend",
    total_lessons: 5,
    enrolled_students: 94,
    is_enrolled: false,
    user_progress_percent: 0,
    lessons: [
      { id: 2, slug: "fastapi-microservices-masterclass-bai-1", title: "Bài 1: Kiến trúc Dependency Injection & Lifespan trong FastAPI", duration_minutes: 25, video_url: "https://www.youtube.com/watch?v=0rsXZXb3vEQ", is_completed: false },
      { id: 3, slug: "fastapi-microservices-masterclass-bai-2", title: "Bài 2: Tối ưu kết nối Async SQLAlchemy 2.0 & Connection Pooling", duration_minutes: 35, video_url: "https://www.youtube.com/watch?v=0rsXZXb3vEQ", is_completed: false },
      { id: 4, slug: "fastapi-microservices-masterclass-bai-3", title: "Bài 3: Triển khai Caching với Redis và Rate Limiter", duration_minutes: 30, video_url: "https://www.youtube.com/watch?v=0rsXZXb3vEQ", is_completed: false },
      { id: 204, slug: "fastapi-microservices-masterclass-bai-4", title: "Bài 4: Xác thực JWT, OAuth2 & Phân quyền RBAC nâng cao", duration_minutes: 40, video_url: "https://www.youtube.com/watch?v=0A_GcXBC-3Q", is_completed: false },
      { id: 205, slug: "fastapi-microservices-masterclass-bai-5", title: "Bài 5: Viết Unit Test & Integration Test với Pytest + Docker", duration_minutes: 35, video_url: "https://www.youtube.com/watch?v=0rsXZXb3vEQ", is_completed: false }
    ]
  },
  {
    id: 3,
    title: "Khóa học Lập trình React 19 & Next.js Thực chiến",
    slug: "react-19-nextjs-thuc-chien",
    description: "Làm chủ Server Actions, Server Components, Zustand state management, TanStack Query và Tailwind CSS để xây dựng web application hiệu năng cao.",
    level: "beginner",
    cover_image: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80",
    instructor_name: "Trần Mai Anh (Senior Frontend)",
    category_name: "Frontend",
    total_lessons: 5,
    enrolled_students: 156,
    is_enrolled: false,
    user_progress_percent: 0,
    lessons: [
      { id: 5, slug: "react-19-nextjs-thuc-chien-bai-1", title: "Bài 1: Nền tảng React 19, Hooks và State Management", duration_minutes: 30, video_url: "https://www.youtube.com/watch?v=SqcY0GlETPk", is_completed: false },
      { id: 6, slug: "react-19-nextjs-thuc-chien-bai-2", title: "Bài 2: Tối ưu render, memoization và Responsive Tailwind", duration_minutes: 40, video_url: "https://www.youtube.com/watch?v=SqcY0GlETPk", is_completed: false },
      { id: 303, slug: "react-19-nextjs-thuc-chien-bai-3", title: "Bài 3: Next.js App Router, Server Components & Server Actions", duration_minutes: 45, video_url: "https://www.youtube.com/watch?v=wm5gMKuwSYk", is_completed: false },
      { id: 304, slug: "react-19-nextjs-thuc-chien-bai-4", title: "Bài 4: Quản lý State toàn cục với Zustand & TanStack Query", duration_minutes: 35, video_url: "https://www.youtube.com/watch?v=SqcY0GlETPk", is_completed: false },
      { id: 305, slug: "react-19-nextjs-thuc-chien-bai-5", title: "Bài 5: Tối ưu SEO, Core Web Vitals & Deploy lên Vercel", duration_minutes: 30, video_url: "https://www.youtube.com/watch?v=wm5gMKuwSYk", is_completed: false }
    ]
  },
  {
    id: 4,
    title: "Khóa học DevOps Thực chiến: Docker, Kubernetes & CI/CD",
    slug: "devops-docker-k8s-cicd",
    description: "Tự động hóa triển khai sản phẩm lên Kubernetes Cluster, quản lý bí mật bảo mật, giám sát Prometheus/Grafana và xây dựng pipeline CI/CD với GitHub Actions.",
    level: "advanced",
    cover_image: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=800&q=80",
    instructor_name: "Lê Hoàng Long (DevOps Architect)",
    category_name: "DevOps",
    total_lessons: 4,
    enrolled_students: 72,
    is_enrolled: false,
    user_progress_percent: 0,
    lessons: [
      { id: 7, slug: "devops-docker-k8s-cicd-bai-1", title: "Bài 1: Docker Multi-Stage Build tối ưu hoá dung lượng", duration_minutes: 25, video_url: "https://www.youtube.com/watch?v=hBYkWQvPVkY", is_completed: false },
      { id: 8, slug: "devops-docker-k8s-cicd-bai-2", title: "Bài 2: Thiết lập K8s Deployment, Service và HPA", duration_minutes: 45, video_url: "https://www.youtube.com/watch?v=DUZEw07g0Gs", is_completed: false },
      { id: 403, slug: "devops-docker-k8s-cicd-bai-3", title: "Bài 3: Xây dựng CI/CD Pipeline tự động với GitHub Actions", duration_minutes: 35, video_url: "https://www.youtube.com/watch?v=R8_veQiYBjI", is_completed: false },
      { id: 404, slug: "devops-docker-k8s-cicd-bai-4", title: "Bài 4: Giám sát Production với Prometheus & Grafana", duration_minutes: 40, video_url: "https://www.youtube.com/watch?v=h4Sl21AKiDg", is_completed: false }
    ]
  },
  {
    id: 5,
    title: "Lập trình Python & Cấu trúc dữ liệu từ Zero đến Hero",
    slug: "python-dsa-zero-to-hero",
    description: "Nắm vững Python hiện đại (3.11+), lập trình hướng đối tượng, cấu trúc dữ liệu (HashMap, Tree, Graph) và tư duy giải thuật chinh phục phỏng vấn Big Tech.",
    level: "beginner",
    cover_image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=800&q=80",
    instructor_name: "Phạm Minh Đức (Senior Engineer)",
    category_name: "Backend",
    total_lessons: 4,
    enrolled_students: 110,
    is_enrolled: false,
    user_progress_percent: 0,
    lessons: [
      { id: 501, slug: "python-dsa-zero-to-hero-bai-1", title: "Bài 1: Python Core: Kiểu dữ liệu, Comprehension & Generator", duration_minutes: 30, video_url: "https://www.youtube.com/watch?v=_uQrJ0TkZlc", is_completed: false },
      { id: 502, slug: "python-dsa-zero-to-hero-bai-2", title: "Bài 2: OOP & Design Patterns thực chiến trong Python", duration_minutes: 35, video_url: "https://www.youtube.com/watch?v=Ej_02ICOIgs", is_completed: false },
      { id: 503, slug: "python-dsa-zero-to-hero-bai-3", title: "Bài 3: Cấu trúc dữ liệu: Array, HashMap, Stack, Queue & Tree", duration_minutes: 45, video_url: "https://www.youtube.com/watch?v=pkYVSkZ2MgU", is_completed: false },
      { id: 504, slug: "python-dsa-zero-to-hero-bai-4", title: "Bài 4: Thuật toán Sắp xếp, Tìm kiếm & Quy hoạch động", duration_minutes: 50, video_url: "https://www.youtube.com/watch?v=oBt53YbR9Kk", is_completed: false }
    ]
  },
  {
    id: 6,
    title: "SQL & Thiết kế Cơ sở dữ liệu PostgreSQL Thực chiến",
    slug: "sql-postgresql-thuc-chien",
    description: "Thiết kế schema chuẩn 3NF, viết truy vấn phức tạp với CTE & Window Functions, tối ưu Index B-Tree/GIN bằng EXPLAIN ANALYZE và xử lý Transaction an toàn.",
    level: "intermediate",
    cover_image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&q=80",
    instructor_name: "Đỗ Quang Huy (Database Architect)",
    category_name: "Database",
    total_lessons: 4,
    enrolled_students: 83,
    is_enrolled: false,
    user_progress_percent: 0,
    lessons: [
      { id: 601, slug: "sql-postgresql-thuc-chien-bai-1", title: "Bài 1: Chuẩn hóa dữ liệu (1NF - 3NF) & Thiết kế Schema ERD", duration_minutes: 30, video_url: "https://www.youtube.com/watch?v=qw--VYLpxG4", is_completed: false },
      { id: 602, slug: "sql-postgresql-thuc-chien-bai-2", title: "Bài 2: Truy vấn nâng cao: JOIN, CTE & Window Functions", duration_minutes: 40, video_url: "https://www.youtube.com/watch?v=qw--VYLpxG4", is_completed: false },
      { id: 603, slug: "sql-postgresql-thuc-chien-bai-3", title: "Bài 3: Tối ưu hiệu năng với Index (B-Tree, GIN) & EXPLAIN ANALYZE", duration_minutes: 45, video_url: "https://www.youtube.com/watch?v=qw--VYLpxG4", is_completed: false },
      { id: 604, slug: "sql-postgresql-thuc-chien-bai-4", title: "Bài 4: Transaction, Isolation Levels & Xử lý Deadlock", duration_minutes: 35, video_url: "https://www.youtube.com/watch?v=qw--VYLpxG4", is_completed: false }
    ]
  }
];

export const LESSON_DETAILS = {
  // ===== COURSE 1: FULL STACK =====
  "full-stack-bai-1": {
    video_url: "https://www.youtube.com/embed/S0SAw6FZeCU",
    objectives: [
      "Nắm vững các thẻ HTML ngữ nghĩa (semantic tags): header, nav, main, section, article, footer.",
      "Xây dựng cấu trúc trang web chuẩn SEO, hỗ trợ Accessibility (a11y) và thân thiện với thiết bị di động.",
      "Hiểu cách trình duyệt phân tích HTML và dựng cây cấu trúc DOM (Document Object Model)."
    ],
    content: "HTML5 là nền tảng cốt lõi của mọi ứng dụng Web. Việc sử dụng đúng thẻ ngữ nghĩa (Semantic HTML) không chỉ giúp mã nguồn dễ bảo trì mà còn giúp công cụ tìm kiếm (Google Bot) và trình đọc màn hình (Screen Reader) hiểu chính xác cấu trúc nội dung trang web.",
    code: `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Trang blog chia sẻ kiến thức lập trình Full-Stack">
  <title>Khóa học Full stack - Bài 1: HTML5 Semantic</title>
</head>
<body>
  <header>
    <nav aria-label="Menu chính">
      <a href="/">IT Blog</a>
      <a href="/courses">Khóa học</a>
    </nav>
  </header>
  <main>
    <article>
      <h1>Khái niệm Web &amp; Cấu trúc HTML5</h1>
      <p>HTML định nghĩa nội dung và cấu trúc ngữ nghĩa của trang web.</p>
    </article>
  </main>
  <footer>
    <p>&copy; 2026 IT Blog Learning Hub</p>
  </footer>
</body>
</html>`,
    challenge: "Hãy tự tạo một trang Portfolio cá nhân gồm phần Giới thiệu, Kỹ năng, Dự án và Form liên hệ bằng 100% thẻ HTML ngữ nghĩa (không lạm dụng thẻ div).",
    tips: "Luôn khai báo thẻ <meta name='viewport'> để website hiển thị chuẩn responsive trên điện thoại và dùng thuộc tính alt cho mọi thẻ <img>."
  },
  "full-stack-bai-2": {
    video_url: "https://www.youtube.com/embed/JJSoEo8JSnc",
    objectives: [
      "Hiểu rõ Box Model (margin, border, padding, content) và box-sizing: border-box.",
      "Thành thạo Flexbox để căn chỉnh bố cục 1 chiều (navbar, card row, center items).",
      "Ứng dụng CSS Grid để xây dựng layout 2 chiều phức tạp chuẩn responsive không cần framework."
    ],
    content: "CSS3 hiện đại với Flexbox và CSS Grid đã giải quyết triệt để bài toán dàn trang từng rất khó khăn trước đây. Kết hợp thêm CSS Variables (--primary-color) và Media Queries, bạn có thể xây dựng giao diện thích ứng mượt mà từ mobile đến desktop 4K.",
    code: `/* styles.css - Bố cục Responsive Grid + Flexbox chuẩn hiện đại */
:root {
  --bg-card: #ffffff;
  --border-color: #e2e8f0;
  --accent: #4f46e5;
}

* { box-sizing: border-box; }

.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
  padding: 1.5rem;
}

.course-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 1rem;
  padding: 1.25rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.course-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px -8px rgba(79, 70, 229, 0.18);
}`,
    challenge: "Xây dựng một thanh Navigation Bar dùng Flexbox (logo bên trái, menu ở giữa, nút Đăng nhập bên phải) và tự động thu gọn trên màn hình dưới 768px.",
    tips: "Sử dụng repeat(auto-fit, minmax(280px, 1fr)) trong CSS Grid để tạo lưới card tự động co giãn mà không cần viết quá nhiều @media queries."
  },
  "full-stack-bai-3": {
    video_url: "https://www.youtube.com/embed/W6NZfCO5SIk",
    objectives: [
      "Làm chủ cú pháp ES6+: let/const, Arrow Function, Destructuring, Spread/Rest và Optional Chaining.",
      "Thao tác DOM hiệu quả, xử lý sự kiện (Event Delegation) và quản lý bất đồng bộ với Promise, async/await.",
      "Gọi REST API bằng fetch() kèm xử lý lỗi try/catch chuẩn xác."
    ],
    content: "JavaScript là ngôn ngữ lập trình duy nhất chạy trực tiếp trên trình duyệt. Hiểu sâu về Event Loop, Closure và async/await là chìa khóa để bạn chuyển tiếp mượt mà sang React, Next.js hay Node.js.",
    code: `// fetchPosts.js - Gọi API bất đồng bộ với async/await & xử lý lỗi chuẩn
async function loadLatestPosts(limit = 5) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(\`/api/v1/posts?limit=\${limit}\`, {
      signal: controller.signal,
      headers: { "Accept": "application/json" }
    });
    if (!res.ok) {
      throw new Error(\`HTTP \${res.status}: Không thể tải danh sách bài viết\`);
    }
    const { items = [] } = await res.json();
    return items.map(({ id, title, author }) => ({
      id,
      title,
      authorName: author?.name ?? "Ẩn danh"
    }));
  } catch (err) {
    console.error("Lỗi tải bài viết:", err.message);
    return [];
  } finally {
    clearTimeout(timeoutId);
  }
}`,
    challenge: "Viết một ứng dụng Todo List thuần JavaScript lưu dữ liệu vào localStorage, có chức năng thêm, đánh dấu hoàn thành, lọc theo trạng thái và xóa công việc.",
    tips: "Luôn dùng const mặc định, chỉ dùng let khi biến thực sự cần gán lại giá trị, và tránh hoàn toàn từ khóa var để không gặp lỗi hoisting."
  },
  "full-stack-bai-4": {
    video_url: "https://www.youtube.com/embed/SqcY0GlETPk",
    objectives: [
      "Hiểu tư duy Component-based, JSX và luồng dữ liệu một chiều (Props).",
      "Sử dụng thành thạo useState, useEffect và custom hooks để tái sử dụng logic.",
      "Xử lý form controlled inputs và hiển thị trạng thái loading/error thân thiện."
    ],
    content: "React giúp chia nhỏ giao diện phức tạp thành các Component độc lập, dễ kiểm thử và tái sử dụng. Khi nắm vững vòng đời render và các Hooks cơ bản, bạn có thể xây dựng mọi SPA (Single Page Application) hiện đại.",
    code: `// CounterWithHistory.jsx - Thực hành Component & Hooks cơ bản
import { useState, useEffect } from "react";

export function StudyTimer({ lessonTitle }) {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer); // Cleanup tránh memory leak
  }, [isRunning]);

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  return (
    <div className="p-4 rounded-xl border">
      <h3>{lessonTitle}</h3>
      <p className="text-2xl font-mono">{mins}:{secs}</p>
      <button onClick={() => setIsRunning((r) => !r)}>
        {isRunning ? "Tạm dừng" : "Bắt đầu học"}
      </button>
    </div>
  );
}`,
    challenge: "Tạo component SearchPosts nhận từ khóa người dùng nhập, áp dụng debounce 300ms trong useEffect trước khi gọi API tìm kiếm.",
    tips: "Luôn trả về hàm cleanup trong useEffect mỗi khi tạo setInterval, setTimeout hoặc gắn event listener lên window."
  },
  "full-stack-bai-5": {
    video_url: "https://www.youtube.com/embed/Oe421EPjeBE",
    objectives: [
      "Thiết kế RESTful API chuẩn HTTP Methods (GET, POST, PUT, PATCH, DELETE) và Status Codes.",
      "Xây dựng Middleware xác thực, ghi log request và xử lý lỗi tập trung trong Express.",
      "Validate dữ liệu đầu vào để bảo vệ server khỏi dữ liệu rác hoặc injection."
    ],
    content: "Backend là trái tim xử lý nghiệp vụ và bảo mật dữ liệu. Với Node.js và Express, bạn có thể xây dựng nhanh chóng một hệ thống REST API tốc độ cao, chia tách rõ ràng tầng Router, Controller và Service.",
    code: `// server.js - REST API chuẩn với Express & Error Handling tập trung
import express from "express";

const app = express();
app.use(express.json());

const courses = [
  { id: 1, title: "Full stack", level: "beginner" },
  { id: 2, title: "FastAPI Masterclass", level: "intermediate" }
];

app.get("/api/courses", (req, res) => {
  const { level } = req.query;
  const result = level ? courses.filter((c) => c.level === level) : courses;
  res.json({ total: result.length, items: result });
});

app.post("/api/courses", (req, res, next) => {
  try {
    const { title, level = "beginner" } = req.body;
    if (!title || title.trim().length < 3) {
      return res.status(400).json({ detail: "Tên khóa học phải có ít nhất 3 ký tự" });
    }
    const created = { id: courses.length + 1, title: title.trim(), level };
    courses.push(created);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

app.use((err, _req, res, _next) => {
  res.status(500).json({ detail: err.message || "Internal Server Error" });
});`,
    challenge: "Bổ sung endpoint PATCH /api/courses/:id và DELETE /api/courses/:id kèm kiểm tra mã lỗi 404 khi không tìm thấy khóa học.",
    tips: "Không bao giờ trả về stack trace chi tiết cho client ở môi trường Production; hãy ghi log nội bộ và chỉ trả thông điệp an toàn."
  },
  "full-stack-bai-6": {
    video_url: "https://www.youtube.com/embed/qw--VYLpxG4",
    objectives: [
      "Kết nối ứng dụng Backend với cơ sở dữ liệu quan hệ PostgreSQL thông qua Connection Pool.",
      "Sử dụng Parameterized Queries để ngăn chặn hoàn toàn lỗ hổng SQL Injection.",
      "Cấu hình biến môi trường (.env), CORS và build production cho cả Frontend & Backend."
    ],
    content: "Bước cuối cùng để hoàn thiện sản phẩm Full-Stack là lưu trữ dữ liệu bền vững trên PostgreSQL và đóng gói triển khai. Bạn sẽ học cách cấu hình CORS an toàn, quản lý biến môi trường và kiểm tra healthcheck hệ thống.",
    code: `// db.js - Kết nối PostgreSQL an toàn với pg Pool & Parameterized Query
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 15,
  idleTimeoutMillis: 30000
});

export async function enrollStudent(userId, courseId) {
  const sql = \`
    INSERT INTO course_enrollments (user_id, course_id, status)
    VALUES ($1, $2, 'enrolled')
    ON CONFLICT (user_id, course_id) DO NOTHING
    RETURNING id, enrolled_at;
  \`;
  const { rows } = await pool.query(sql, [userId, courseId]);
  return rows[0] || { alreadyEnrolled: true };
}`,
    challenge: "Viết truy vấn SQL lấy danh sách khóa học kèm tổng số bài học đã hoàn thành của một user cụ thể bằng LEFT JOIN và COUNT.",
    tips: "Tuyệt đối không nối chuỗi trực tiếp vào câu lệnh SQL; luôn dùng tham số hóa ($1, $2) hoặc ORM như SQLAlchemy / Prisma."
  },

  // ===== COURSE 2: FASTAPI =====
  "fastapi-microservices-masterclass-bai-1": {
    video_url: "https://www.youtube.com/embed/0rsXZXb3vEQ",
    objectives: [
      "Hiểu rõ kiến trúc Dependency Injection (DI) trong FastAPI qua hàm Depends().",
      "Sử dụng Lifespan context manager (asynccontextmanager) thay thế cho startup/shutdown events cũ.",
      "Tối ưu quản trị tài nguyên kết nối Database và Redis theo vòng đời ứng dụng."
    ],
    content: "FastAPI cung cấp hệ thống Dependency Injection cực kỳ mạnh mẽ và dễ mở rộng. Thay vì sử dụng các sự kiện @app.on_event('startup') đã bị deprecate, FastAPI khuyến nghị dùng Lifespan context manager để khởi tạo connection pools trước khi nhận request và giải phóng an toàn khi ứng dụng shutdown.",
    code: `# main.py - Quản trị Lifespan và Dependency Injection trong FastAPI
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends
import redis.asyncio as aioredis

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.redis = await aioredis.from_url("redis://localhost:6379", decode_responses=True)
    yield
    await app.state.redis.close()

app = FastAPI(lifespan=lifespan)

async def get_redis():
    return app.state.redis

@app.get("/api/v1/ping")
async def ping(r = Depends(get_redis)):
    await r.set("last_ping", "ok", ex=60)
    return {"status": "healthy", "redis": await r.get("last_ping")}`,
    challenge: "Hãy cài đặt thêm một dependency get_current_user để kiểm tra token JWT từ Header Authorization và gắn thông tin user vào request state.",
    tips: "Luôn dùng yield trong dependencies khi cần dọn dẹp tài nguyên (ví dụ đóng session SQLAlchemy: yield db sau đó db.close())."
  },
  "fastapi-microservices-masterclass-bai-2": {
    video_url: "https://www.youtube.com/embed/0rsXZXb3vEQ",
    objectives: [
      "Cấu hình AsyncSession và create_async_engine trong SQLAlchemy 2.0.",
      "Thiết lập Connection Pooling (pool_size, max_overflow, pool_recycle).",
      "Tránh các lỗi N+1 query phổ biến bằng selectinload và joinedload."
    ],
    content: "SQLAlchemy 2.0 chuyển hẳn sang phong cách Async native với async_sessionmaker. Việc tối ưu kích thước pool_size và pool_recycle giúp hệ thống tránh tình trạng nghẽn connection khi hàng nghìn request đổ về đồng thời.",
    code: `# database.py - Cấu hình Async SQLAlchemy 2.0 Connection Pool
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

DATABASE_URL = "postgresql+asyncpg://postgres:secret@localhost:5432/itblog_db"

engine = create_async_engine(
    DATABASE_URL,
    echo=False,
    pool_size=20,
    max_overflow=10,
    pool_recycle=1800,
    pool_pre_ping=True
)

AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)`,
    challenge: "Viết hàm context manager get_async_db() để tự động rollback khi gặp Exception trong transaction.",
    tips: "Đặt pool_pre_ping=True để ngăn ngừa các lỗi OperationalError do PostgreSQL tự ngắt idle connection từ phía firewall."
  },
  "fastapi-microservices-masterclass-bai-3": {
    video_url: "https://www.youtube.com/embed/0rsXZXb3vEQ",
    objectives: [
      "Hiểu kiến trúc Cache-Aside Pattern với Redis Cluster.",
      "Triển khai middleware Rate Limiter giới hạn 100 requests/phút cho từng IP.",
      "Chiến lược Invalidation Cache khi dữ liệu thay đổi để tránh Dirty Reads."
    ],
    content: "Caching giúp giảm tải tới 90% truy vấn trực tiếp vào Database. Khi kết hợp với Sliding Window Rate Limiting, hệ thống sẽ được bảo vệ tuyệt đối trước các đợt tấn công DoS hoặc spam API.",
    code: `# cache_service.py - Cache-Aside Pattern với Redis
import json

async def get_cached_or_fetch(redis_client, key: str, fetch_func, ttl_seconds: int = 300):
    cached = await redis_client.get(key)
    if cached:
        return json.loads(cached)
    data = await fetch_func()
    await redis_client.set(key, json.dumps(data), ex=ttl_seconds)
    return data`,
    challenge: "Xây dựng thuật toán Token Bucket bằng Redis Lua script để kiểm soát rate limit với độ trễ dưới 1ms.",
    tips: "Luôn đặt thời gian hết hạn (TTL) và thêm jitter (ngẫu nhiên +- vài giây) để tránh hiện tượng Cache Stampede."
  },
  "fastapi-microservices-masterclass-bai-4": {
    video_url: "https://www.youtube.com/embed/0A_GcXBC-3Q",
    objectives: [
      "Hiểu cơ chế Access Token ngắn hạn + Refresh Token dài hạn chuẩn bảo mật.",
      "Băm mật khẩu an toàn với bcrypt/argon2 và chống timing attack.",
      "Thiết kế Dependency phân quyền RBAC (admin, moderator, author, user) tái sử dụng cho mọi router."
    ],
    content: "Xác thực và phân quyền là tuyến phòng thủ đầu tiên của API. Bằng cách tách biệt Access Token (15-30 phút) và Refresh Token, kết hợp dependency require_roles(), bạn kiểm soát quyền truy cập chi tiết tới từng endpoint.",
    code: `# security.py - Tạo JWT & Dependency phân quyền RBAC
from datetime import datetime, timedelta, timezone
from fastapi import Depends, HTTPException, status
import jwt

SECRET_KEY = "change-me-in-production"
ALGORITHM = "HS256"

def create_access_token(subject: int, expires_minutes: int = 30) -> str:
    payload = {
        "sub": str(subject),
        "type": "access",
        "exp": datetime.now(timezone.utc) + timedelta(minutes=expires_minutes),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def require_roles(*allowed_roles: str):
    def role_checker(current_user = Depends(get_current_active_user)):
        user_roles = {r.name for r in current_user.roles}
        if not current_user.is_superuser and not user_roles.intersection(allowed_roles):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Không đủ quyền truy cập")
        return current_user
    return role_checker`,
    challenge: "Thêm cơ chế Token Blacklist bằng Redis khi người dùng bấm Đăng xuất để vô hiệu hóa token ngay lập tức.",
    tips: "Không bao giờ lưu thông tin nhạy cảm (mật khẩu, số CMND) vào JWT payload vì JWT chỉ được mã hóa Base64 chứ không mã hóa bí mật."
  },
  "fastapi-microservices-masterclass-bai-5": {
    video_url: "https://www.youtube.com/embed/0rsXZXb3vEQ",
    objectives: [
      "Cấu hình Pytest + FastAPI TestClient với database tách biệt (SQLite in-memory hoặc Testcontainers).",
      "Override dependency get_db() để mỗi test case chạy trong một transaction độc lập.",
      "Kiểm thử đầy đủ các luồng Happy Path, Validation Error (422) và Permission Denied (403)."
    ],
    content: "Một hệ thống Microservices tin cậy bắt buộc phải có bộ kiểm thử tự động chạy nhanh và ổn định. Với pytest fixtures và app.dependency_overrides, bạn có thể test hàng trăm endpoint trong vài giây.",
    code: `# test_courses.py - Kiểm thử FastAPI endpoint với Pytest & TestClient
def test_enroll_and_complete_lesson(client, admin_headers):
    res = client.post("/api/v1/courses", json={
        "title": "FastAPI Testing",
        "description": "Khóa học kiểm thử API thực chiến",
        "level": "intermediate",
        "lessons": [{"title": "Bài 1: Pytest Fixtures", "duration_minutes": 20}]
    }, headers=admin_headers)
    assert res.status_code == 201
    course = res.json()
    assert course["total_lessons"] == 1`,
    challenge: "Viết test case kiểm tra user thường gọi POST /api/v1/courses phải nhận về HTTP 403 Forbidden.",
    tips: "Sử dụng transaction rollback sau mỗi test case để giữ database sạch sẽ mà không cần drop/create lại bảng liên tục."
  },

  // ===== COURSE 3: REACT 19 & NEXT.JS =====
  "react-19-nextjs-thuc-chien-bai-1": {
    video_url: "https://www.youtube.com/embed/SqcY0GlETPk",
    objectives: [
      "Làm quen với các tính năng mới trong React 19: Action Hooks, useActionState, useOptimistic.",
      "Hiểu rõ sự khác biệt giữa Client Components và React Server Components (RSC).",
      "Quản lý Global State hiệu quả với Zustand thay thế cho Redux cồng kềnh."
    ],
    content: "React 19 mang đến cuộc cách mạng lớn về xử lý Form và State không đồng bộ. Với useActionState và useOptimistic, bạn có thể cập nhật giao diện người dùng ngay lập tức trước khi server phản hồi, mang lại trải nghiệm mượt mà tuyệt đối.",
    code: `// LikeButton.jsx - Ứng dụng useOptimistic trong React 19
import { useOptimistic, useTransition } from "react";

export function LikeButton({ initialLikes, postId, onLikeApi }) {
  const [isPending, startTransition] = useTransition();
  const [optimisticLikes, setOptimisticLikes] = useOptimistic(
    initialLikes,
    (current, delta) => current + delta
  );

  const handleLike = () => {
    startTransition(async () => {
      setOptimisticLikes(1);
      await onLikeApi(postId);
    });
  };

  return (
    <button
      onClick={handleLike}
      disabled={isPending}
      className="btn btn-sm btn-primary rounded-xl gap-2 font-bold"
    >
      <span>❤️ Thích</span>
      <span className="badge badge-sm">{optimisticLikes}</span>
    </button>
  );
}`,
    challenge: "Tạo một Zustand store để lưu trữ danh sách các bài viết đã đánh dấu yêu thích và đồng bộ tự động với localStorage.",
    tips: "Không đặt các hook trạng thái phía Client (useState, useEffect) vào React Server Components; hãy phân tách rõ ràng ranh giới 'use client'."
  },
  "react-19-nextjs-thuc-chien-bai-2": {
    video_url: "https://www.youtube.com/embed/SqcY0GlETPk",
    objectives: [
      "Phân tích re-render bằng React Developer Tools Profiler.",
      "Ứng dụng useMemo và useCallback đúng nơi, tránh tối ưu hóa sớm (premature optimization).",
      "Xây dựng giao diện responsive chuẩn mobile-first với DaisyUI và Tailwind CSS v4."
    ],
    content: "Một lỗi phổ biến của frontend developer là bọc useCallback vô tội vạ. Bài học này sẽ chỉ ra chính xác khi nào một component thực sự cần memoization, cách chia nhỏ component để tận dụng React 19 Compiler và thiết kế lưới responsive mượt mà.",
    code: `// ExpensiveDataGrid.jsx - Tối ưu render với useMemo
import { useMemo, useState } from "react";

export function DataGrid({ rawItems }) {
  const [filterQuery, setFilterQuery] = useState("");

  const filteredData = useMemo(() => {
    const q = filterQuery.toLowerCase().trim();
    if (!q) return rawItems;
    return rawItems.filter(item => item.title.toLowerCase().includes(q));
  }, [rawItems, filterQuery]);

  return (
    <div className="space-y-4">
      <input
        type="text"
        placeholder="Lọc dữ liệu..."
        value={filterQuery}
        onChange={(e) => setFilterQuery(e.target.value)}
        className="input input-bordered rounded-xl w-full"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredData.map(item => (
          <div key={item.id} className="card bg-base-100 border border-base-300 p-4 rounded-2xl shadow-xs">
            <h4 className="font-bold text-base-content">{item.title}</h4>
          </div>
        ))}
      </div>
    </div>
  );
}`,
    challenge: "Sử dụng React.memo kết hợp custom comparison function để ngăn chặn component bình luận bị render lại khi cha cập nhật.",
    tips: "Trong Tailwind CSS, hãy luôn viết class cho màn hình nhỏ nhất trước (mobile), sau đó mới thêm các tiền tố sm:, md:, lg: để ghi đè."
  },
  "react-19-nextjs-thuc-chien-bai-3": {
    video_url: "https://www.youtube.com/embed/wm5gMKuwSYk",
    objectives: [
      "Hiểu kiến trúc App Router (page.tsx, layout.tsx, loading.tsx, error.tsx) trong Next.js.",
      "Phân biệt Rendering Strategies: SSR, SSG, ISR và Streaming với Suspense.",
      "Sử dụng Server Actions ('use server') để mutate dữ liệu trực tiếp mà không cần viết API route thủ công."
    ],
    content: "Next.js App Router kết hợp sức mạnh của React Server Components giúp giảm tối đa kích thước JavaScript gửi xuống trình duyệt, tăng tốc độ First Contentful Paint và cải thiện SEO tự nhiên.",
    code: `// app/courses/actions.ts - Next.js Server Action chuẩn Production
"use server";

import { revalidatePath } from "next/cache";

export async function enrollCourseAction(courseId: number) {
  const res = await fetch(\`\${process.env.API_URL}/courses/\${courseId}/enroll\`, {
    method: "POST",
    cache: "no-store"
  });
  if (!res.ok) {
    return { ok: false, message: "Đăng ký khóa học thất bại" };
  }
  revalidatePath("/courses");
  return { ok: true };
}`,
    challenge: "Tạo một trang chi tiết khóa học sử dụng generateMetadata() để tự động sinh OpenGraph tags theo từng khóa học.",
    tips: "Luôn bọc các phần tải dữ liệu chậm bằng <Suspense fallback={<Skeleton />}> để người dùng thấy khung giao diện ngay lập tức."
  },
  "react-19-nextjs-thuc-chien-bai-4": {
    video_url: "https://www.youtube.com/embed/SqcY0GlETPk",
    objectives: [
      "Phân biệt Client UI State (modal, theme, sidebar) và Server Cache State (danh sách bài viết, user profile).",
      "Xây dựng Store gọn nhẹ bằng Zustand kèm middleware persist.",
      "Áp dụng TanStack Query để tự động cache, dedupe request và refetch dữ liệu nền."
    ],
    content: "Phần lớn các bug giao diện xuất phát từ việc trộn lẫn dữ liệu server vào state đồng bộ thủ công. Kết hợp Zustand cho UI state và TanStack Query cho Server state giúp code sạch hơn 50%.",
    code: `// useCourseStore.js - Quản lý trạng thái học tập với Zustand
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useCourseStore = create(
  persist(
    (set) => ({
      activeCourseId: null,
      playbackSpeed: 1,
      setActiveCourse: (id) => set({ activeCourseId: id }),
      setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
    }),
    { name: "it-blog-learning-prefs" }
  )
);`,
    challenge: "Cài đặt Optimistic Update với useMutation của TanStack Query khi người dùng bấm đánh dấu hoàn thành bài học.",
    tips: "Chỉ dùng selector lấy đúng trường cần thiết trong Zustand (ví dụ useCourseStore(s => s.playbackSpeed)) để tránh re-render thừa."
  },
  "react-19-nextjs-thuc-chien-bai-5": {
    video_url: "https://www.youtube.com/embed/wm5gMKuwSYk",
    objectives: [
      "Hiểu 3 chỉ số Core Web Vitals quan trọng: LCP, INP và CLS.",
      "Tối ưu hóa hình ảnh (WebP/AVIF, lazy loading), font chữ và Code Splitting bằng dynamic import.",
      "Thiết lập biến môi trường, sitemap.xml và triển khai tự động lên Vercel."
    ],
    content: "Một ứng dụng đẹp nhưng tải chậm sẽ mất 40% người dùng ngay từ 3 giây đầu tiên. Bài học này hướng dẫn cách đo lường bằng Lighthouse, tách bundle code và đưa sản phẩm ra internet an toàn.",
    code: `// LazyRoutes.jsx - Code Splitting giảm kích thước bundle ban đầu
import { lazy, Suspense } from "react";

const CoursesPage = lazy(() => import("./pages/courses"));
const QuizPage = lazy(() => import("./pages/quiz"));

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="p-8 text-center">Đang tải trang...</div>}>
      <CoursesPage />
    </Suspense>
  );
}`,
    challenge: "Chạy Lighthouse trên bản build production (npm run build && npm run preview) và tối ưu để đạt điểm Performance >= 90.",
    tips: "Luôn đặt width/height hoặc aspect-ratio cố định cho thẻ img và video iframe để chỉ số CLS (Cumulative Layout Shift) tiệm cận 0."
  },

  // ===== COURSE 4: DEVOPS =====
  "devops-docker-k8s-cicd-bai-1": {
    video_url: "https://www.youtube.com/embed/hBYkWQvPVkY",
    objectives: [
      "Xây dựng Dockerfile chuẩn Multi-Stage Build giảm 80% kích thước image.",
      "Chạy container dưới quyền Non-root user để tăng cường bảo mật container.",
      "Tối ưu hóa Docker Layer Caching đẩy nhanh tốc độ build CI/CD."
    ],
    content: "Việc đưa toàn bộ môi trường biên dịch (build tools, SDK, dev dependencies) vào production container image là rủi ro bảo mật nghiêm trọng và làm phình to dung lượng. Multi-stage build tách biệt giai đoạn build và runtime, mang lại image chỉ vài chục megabyte.",
    code: `# Dockerfile - Multi-stage Build tối ưu cho ứng dụng Python FastAPI
FROM python:3.12-slim AS builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends gcc && rm -rf /var/lib/apt/lists/*
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

FROM python:3.12-slim AS runner
WORKDIR /app
RUN useradd -m -u 1001 appuser
USER 1001
COPY --from=builder /root/.local /home/appuser/.local
COPY . .
ENV PATH=/home/appuser/.local/bin:$PATH
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
    challenge: "Hãy viết lệnh Docker kiểm tra kích thước image trước và sau khi áp dụng Multi-stage build và phân tích các layer bằng tool Dive.",
    tips: "Đặt các lệnh ít thay đổi (như COPY requirements.txt và pip install) lên trên để tận dụng tối đa Docker Layer Cache khi sửa mã nguồn code."
  },
  "devops-docker-k8s-cicd-bai-2": {
    video_url: "https://www.youtube.com/embed/DUZEw07g0Gs",
    objectives: [
      "Khởi tạo K8s Deployment với RollingUpdate strategy không gián đoạn dịch vụ (Zero-downtime).",
      "Cấu hình Service ClusterIP và Ingress Controller điều hướng traffic.",
      "Thiết lập Horizontal Pod Autoscaler (HPA) tự động scale theo CPU và Memory."
    ],
    content: "Kubernetes là tiêu chuẩn thực tế để vận hành microservices quy mô lớn. Với RollingUpdate và cấu hình liveness/readiness probes chuẩn xác, ứng dụng của bạn sẽ được deploy phiên bản mới liên tục mà người dùng không hề gặp lỗi 502/504.",
    code: `# deployment.yaml - K8s Deployment & Autoscaling
apiVersion: apps/v1
kind: Deployment
metadata:
  name: itblog-api-deployment
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: itblog-api
  template:
    metadata:
      labels:
        app: itblog-api
    spec:
      containers:
      - name: api
        image: itblog-api:v2.0
        ports:
        - containerPort: 8000
        resources:
          limits:
            cpu: "500m"
            memory: "512Mi"
          requests:
            cpu: "100m"
            memory: "128Mi"`,
    challenge: "Thiết lập một HPA (HorizontalPodAutoscaler) tự động scale từ 3 pods lên tối đa 10 pods khi CPU vượt ngưỡng 75%.",
    tips: "Luôn khai báo resources.requests và resources.limits; nếu không có requests, HPA sẽ không thể tính toán được tỷ lệ phần trăm CPU sử dụng."
  },
  "devops-docker-k8s-cicd-bai-3": {
    video_url: "https://www.youtube.com/embed/R8_veQiYBjI",
    objectives: [
      "Thiết kế workflow GitHub Actions tự động chạy Lint, Unit Test và Build khi có Pull Request.",
      "Sử dụng GitHub Secrets và OIDC để xác thực an toàn khi push Docker image lên Registry.",
      "Tự động hóa deploy lên server Production chỉ khi branch main pass toàn bộ test."
    ],
    content: "CI/CD giúp loại bỏ thao tác deploy thủ công dễ gây lỗi con người. Mỗi lần bạn push code lên GitHub, pipeline sẽ tự động kiểm tra chất lượng mã nguồn, chạy bộ test backend/frontend và đóng gói bản phát hành mới.",
    code: `# .github/workflows/ci-cd.yml - Pipeline kiểm thử & build tự động
name: CI-CD Pipeline
on:
  push:
    branches: [main, feature/dev-work]
  pull_request:
    branches: [main]

jobs:
  test-and-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci && npm run lint && npm run build
      - uses: actions/setup-python@v5
        with:
          python-version: "3.11"
      - run: pip install -r backend/requirements.txt && pytest backend/tests`,
    challenge: "Thêm bước caching pip dependencies và upload artifact coverage report sau khi chạy pytest.",
    tips: "Không bao giờ commit file .env hoặc API key lên Git; hãy cấu hình toàn bộ biến bí mật trong GitHub Repository Secrets."
  },
  "devops-docker-k8s-cicd-bai-4": {
    video_url: "https://www.youtube.com/embed/h4Sl21AKiDg",
    objectives: [
      "Thu thập metrics ứng dụng (RPS, Latency P95, Error Rate 5xx) bằng Prometheus.",
      "Thiết kế Dashboard trực quan trên Grafana theo dõi sức khỏe CPU, RAM và Database Pool.",
      "Cấu hình Alertmanager cảnh báo tức thời qua Slack/Telegram khi hệ thống quá tải."
    ],
    content: "Triển khai xong mới chỉ là một nửa chặng đường; khả năng quan sát (Observability) mới giúp bạn ngủ ngon mỗi đêm. Kết hợp Prometheus và Grafana giúp phát hiện nghẽn cổ chai trước khi người dùng phàn nàn.",
    code: `# prometheus.yml - Cấu hình scrape metrics từ FastAPI & Node Exporter
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: "itblog-backend"
    metrics_path: "/metrics"
    static_configs:
      - targets: ["backend:8000"]

  - job_name: "postgres-exporter"
    static_configs:
      - targets: ["postgres-exporter:9187"]`,
    challenge: "Viết PromQL tính tỷ lệ request lỗi HTTP 5xx trên tổng số request trong 5 phút gần nhất.",
    tips: "Hãy theo dõi độ trễ ở phân vị P95 và P99 thay vì chỉ nhìn giá trị trung bình (average), vì average thường che giấu các request bị treo rất lâu."
  },

  // ===== COURSE 5: PYTHON & DSA =====
  "python-dsa-zero-to-hero-bai-1": {
    video_url: "https://www.youtube.com/embed/_uQrJ0TkZlc",
    objectives: [
      "Hiểu sự khác biệt giữa List, Tuple, Set, Dict và độ phức tạp Big-O của từng cấu trúc.",
      "Viết code Pythonic với List/Dict Comprehension, unpack và f-strings.",
      "Ứng dụng Generator (yield) để xử lý dữ liệu hàng triệu dòng mà không tràn RAM."
    ],
    content: "Python nổi tiếng vì cú pháp ngắn gọn, nhưng viết code Python vừa sạch vừa tối ưu bộ nhớ đòi hỏi hiểu rõ bản chất iterator, generator và cấu trúc băm (hash table) bên dưới dict/set.",
    code: `# generator_demo.py - Đọc file log lớn tiết kiệm RAM với Generator
def stream_error_lines(file_path: str):
    with open(file_path, "r", encoding="utf-8") as f:
        for line_no, line in enumerate(f, start=1):
            if "ERROR" in line:
                yield line_no, line.strip()

# Dict comprehension đếm tần suất từ khóa
tags = ["python", "fastapi", "python", "docker", "fastapi"]
freq = {t: tags.count(t) for t in set(tags)}
print(freq)`,
    challenge: "Viết một generator function fibonacci(n) sinh n số Fibonacci đầu tiên với độ phức tạp bộ nhớ O(1).",
    tips: "Kiểm tra phần tử có nằm trong tập hợp lớn hay không nên dùng set (`x in my_set`, O(1)) thay vì list (`x in my_list`, O(n))."
  },
  "python-dsa-zero-to-hero-bai-2": {
    video_url: "https://www.youtube.com/embed/Ej_02ICOIgs",
    objectives: [
      "Thiết kế Class, Kế thừa, Đa hình và Dataclass/Protocol trong Python hiện đại.",
      "Áp dụng các Design Patterns phổ biến: Strategy, Factory và Repository Pattern.",
      "Viết Type Hints chuẩn xác để IDE và mypy/pyright bắt lỗi trước khi chạy."
    ],
    content: "Khi dự án Python lớn dần, lập trình hướng đối tượng (OOP) kết hợp Type Hints và Design Patterns giúp tách biệt logic nghiệp vụ khỏi tầng lưu trữ, giúp team dễ mở rộng tính năng mà không phá vỡ code cũ.",
    code: `# strategy_pattern.py - Áp dụng Strategy Pattern cho cổng thanh toán
from typing import Protocol

class NotificationSender(Protocol):
    def send(self, recipient: str, message: str) -> bool: ...

class EmailSender:
    def send(self, recipient: str, message: str) -> bool:
        print(f"[Email -> {recipient}]: {message}")
        return True

class NotificationService:
    def __init__(self, sender: NotificationSender):
        self._sender = sender

    def notify(self, to: str, msg: str) -> bool:
        return self._sender.send(to, msg)`,
    challenge: "Cài đặt thêm lớp TelegramSender tuân thủ Protocol NotificationSender mà không cần kế thừa trực tiếp.",
    tips: "Ưu tiên Composition (gắn dependency qua __init__) hơn Inheritance (kế thừa sâu nhiều tầng) để code linh hoạt và dễ mock khi viết unit test."
  },
  "python-dsa-zero-to-hero-bai-3": {
    video_url: "https://www.youtube.com/embed/pkYVSkZ2MgU",
    objectives: [
      "Cài đặt và phân tích độ phức tạp của Stack, Queue, Linked List và HashMap.",
      "Thành thạo duyệt cây nhị phân (DFS Pre/In/Post-order và BFS Level-order).",
      "Biết cách chọn cấu trúc dữ liệu phù hợp cho từng bài toán thực tế."
    ],
    content: "Cấu trúc dữ liệu quyết định tốc độ thuật toán. Hiểu rõ khi nào dùng HashMap để tra cứu O(1), khi nào dùng Queue (collections.deque) cho BFS hoặc Heap (heapq) cho bài toán Top-K sẽ giúp bạn vượt qua hầu hết các bài phỏng vấn kỹ thuật.",
    code: `# bfs_tree.py - Duyệt cây theo tầng (BFS) với collections.deque
from collections import deque

def level_order_traversal(root):
    if not root:
        return []
    result, queue = [], deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        result.append(level)
    return result`,
    challenge: "Cài đặt bài toán kiểm tra dấu ngoặc hợp lệ `()[]{}` bằng Stack với độ phức tạp O(n).",
    tips: "Trong Python, luôn dùng `collections.deque` cho Queue vì `list.pop(0)` tốn O(n) trong khi `deque.popleft()` chỉ tốn O(1)."
  },
  "python-dsa-zero-to-hero-bai-4": {
    video_url: "https://www.youtube.com/embed/oBt53YbR9Kk",
    objectives: [
      "Nắm vững Binary Search (Tìm kiếm nhị phân) trên mảng đã sắp xếp và trên không gian đáp án.",
      "Hiểu nguyên lý chia để trị của Merge Sort, Quick Sort.",
      "Tiếp cận Quy hoạch động (Dynamic Programming) từ Memoization (Top-Down) đến Tabulation (Bottom-Up)."
    ],
    content: "Quy hoạch động và Tìm kiếm nhị phân là hai kỹ thuật xuất hiện nhiều nhất trong các kỳ thi lập trình và phỏng vấn. Bài học sẽ hướng dẫn phương pháp xác định bài toán con, công thức chuyển trạng thái và tối ưu không gian nhớ.",
    code: `# dp_and_bsearch.py - Tìm kiếm nhị phân & Quy hoạch động (Climbing Stairs)
def binary_search(nums: list[int], target: int) -> int:
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = left + (right - left) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b`,
    challenge: "Giải bài toán Coin Change: tìm số đồng xu ít nhất để đổi thành số tiền `amount` cho trước bằng Dynamic Programming.",
    tips: "Khi viết Binary Search, luôn tính `mid = left + (right - left) // 2` để giữ thói quen tốt tránh tràn số ở các ngôn ngữ như C++/Java."
  },

  // ===== COURSE 6: SQL & POSTGRESQL =====
  "sql-postgresql-thuc-chien-bai-1": {
    video_url: "https://www.youtube.com/embed/qw--VYLpxG4",
    objectives: [
      "Hiểu các dạng chuẩn 1NF, 2NF, 3NF để tránh dư thừa dữ liệu và bất thường khi cập nhật.",
      "Thiết kế quan hệ 1-1, 1-N và N-N (bảng trung gian) với Foreign Key và ON DELETE CASCADE/SET NULL.",
      "Chọn đúng kiểu dữ liệu PostgreSQL: BIGINT, TIMESTAMPTZ, JSONB, UUID."
    ],
    content: "Một thiết kế database tốt ngay từ ngày đầu sẽ cứu dự án khỏi hàng loạt nợ kỹ thuật về sau. Bạn sẽ học cách chuyển đổi bài toán nghiệp vụ thực tế (Blog, Khóa học, Bình luận) thành lược đồ ERD chuẩn xác.",
    code: `-- schema.sql - Thiết kế bảng chuẩn hóa cho hệ thống Khóa học
CREATE TABLE courses (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(280) UNIQUE NOT NULL,
  level VARCHAR(30) NOT NULL DEFAULT 'beginner',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE course_lessons (
  id BIGSERIAL PRIMARY KEY,
  course_id BIGINT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  duration_minutes INT NOT NULL DEFAULT 15 CHECK (duration_minutes > 0),
  order_index INT NOT NULL DEFAULT 0
);`,
    challenge: "Thiết kế thêm bảng `course_reviews` cho phép mỗi học viên đánh giá 1-5 sao tối đa 1 lần cho mỗi khóa học (dùng UNIQUE constraint).",
    tips: "Trong PostgreSQL, luôn dùng `TIMESTAMPTZ` (có múi giờ) thay cho `TIMESTAMP` thường để tránh lệch giờ giữa các server."
  },
  "sql-postgresql-thuc-chien-bai-2": {
    video_url: "https://www.youtube.com/embed/qw--VYLpxG4",
    objectives: [
      "Phân biệt rõ INNER JOIN, LEFT JOIN và cách tránh nhân bản dòng khi join nhiều bảng.",
      "Viết truy vấn sạch, dễ đọc với CTE (WITH ... AS).",
      "Xếp hạng, tính tổng lũy kế bằng Window Functions (ROW_NUMBER, RANK, SUM() OVER)."
    ],
    content: "CTE và Window Functions biến SQL từ ngôn ngữ lấy dữ liệu đơn giản thành công cụ phân tích báo cáo cực mạnh, giúp giảm số lượng round-trip giữa backend và database.",
    code: `-- analytics.sql - Xếp hạng khóa học có nhiều học viên nhất theo từng danh mục
WITH course_stats AS (
  SELECT
    c.id,
    c.title,
    cat.name AS category_name,
    COUNT(e.id) AS total_students
  FROM courses c
  LEFT JOIN categories cat ON cat.id = c.category_id
  LEFT JOIN course_enrollments e ON e.course_id = c.id
  GROUP BY c.id, c.title, cat.name
)
SELECT
  *,
  RANK() OVER (PARTITION BY category_name ORDER BY total_students DESC) AS rank_in_category
FROM course_stats;`,
    challenge: "Viết truy vấn dùng CTE tính tỷ lệ hoàn thành (%) trung bình của tất cả học viên cho mỗi khóa học.",
    tips: "Không dùng WHERE lọc cột của bảng bên phải trong LEFT JOIN nếu không muốn nó tự biến thành INNER JOIN; hãy đặt điều kiện đó vào mệnh đề ON."
  },
  "sql-postgresql-thuc-chien-bai-3": {
    video_url: "https://www.youtube.com/embed/qw--VYLpxG4",
    objectives: [
      "Đọc hiểu kế hoạch thực thi câu lệnh SQL bằng EXPLAIN (ANALYZE, BUFFERS).",
      "Phân biệt Seq Scan, Index Scan và Index Only Scan.",
      "Tạo Composite Index đúng thứ tự cột và GIN Index cho JSONB / Full-text Search."
    ],
    content: "Khi bảng đạt vài triệu dòng, một truy vấn thiếu index có thể làm CPU database tăng vọt 100%. Bài học này hướng dẫn cách đọc EXPLAIN ANALYZE và đặt index chính xác.",
    code: `-- indexes.sql - Tạo Index tối ưu truy vấn lọc & tìm kiếm
CREATE INDEX CONCURRENTLY idx_posts_status_published
ON posts (status, published_at DESC)
WHERE status = 'approved';

-- Kiểm tra hiệu năng thực tế
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, title, published_at
FROM posts
WHERE status = 'approved'
ORDER BY published_at DESC
LIMIT 20;`,
    challenge: "Tạo Partial Index chỉ đánh chỉ mục cho các thông báo chưa đọc (`WHERE is_read = false`) và kiểm tra kích thước index tiết kiệm được.",
    tips: "Trên môi trường Production, luôn dùng `CREATE INDEX CONCURRENTLY` để không khóa ghi (lock writes) lên bảng lớn."
  },
  "sql-postgresql-thuc-chien-bai-4": {
    video_url: "https://www.youtube.com/embed/qw--VYLpxG4",
    objectives: [
      "Hiểu 4 tính chất ACID và các mức cô lập (Read Committed, Repeatable Read, Serializable).",
      "Phòng chống Race Condition khi cập nhật số dư/số lượng bằng SELECT ... FOR UPDATE.",
      "Nhận diện nguyên nhân gây Deadlock và cách sắp xếp thứ tự khóa để phòng tránh."
    ],
    content: "Trong hệ thống nhiều người dùng đồng thời, hai giao dịch có thể ghi đè dữ liệu của nhau nếu thiếu Transaction hoặc Locking đúng cách. Nắm vững Row-level Locking giúp dữ liệu luôn nhất quán tuyệt đối.",
    code: `-- transaction_lock.sql - Cập nhật an toàn chống Race Condition
BEGIN;

SELECT id, enrolled_count
FROM courses
WHERE id = 1
FOR UPDATE;

INSERT INTO course_enrollments (user_id, course_id)
VALUES (42, 1)
ON CONFLICT (user_id, course_id) DO NOTHING;

COMMIT;`,
    challenge: "Mô phỏng hai session cùng khóa 2 dòng theo thứ tự ngược nhau để quan sát cách PostgreSQL phát hiện và ngắt Deadlock.",
    tips: "Giữ transaction càng ngắn gọn càng tốt; tuyệt đối không gọi HTTP API bên ngoài trong khi đang mở transaction database."
  }
};

// Backwards-compatible aliases by numeric lesson IDs
LESSON_DETAILS[1] = LESSON_DETAILS["full-stack-bai-1"];
LESSON_DETAILS[2] = LESSON_DETAILS["fastapi-microservices-masterclass-bai-1"];
LESSON_DETAILS[3] = LESSON_DETAILS["fastapi-microservices-masterclass-bai-2"];
LESSON_DETAILS[4] = LESSON_DETAILS["fastapi-microservices-masterclass-bai-3"];
LESSON_DETAILS[5] = LESSON_DETAILS["react-19-nextjs-thuc-chien-bai-1"];
LESSON_DETAILS[6] = LESSON_DETAILS["react-19-nextjs-thuc-chien-bai-2"];
LESSON_DETAILS[7] = LESSON_DETAILS["devops-docker-k8s-cicd-bai-1"];
LESSON_DETAILS[8] = LESSON_DETAILS["devops-docker-k8s-cicd-bai-2"];

LESSON_DETAILS[11] = LESSON_DETAILS["fastapi-microservices-masterclass-bai-1"];
LESSON_DETAILS[12] = LESSON_DETAILS["fastapi-microservices-masterclass-bai-2"];
LESSON_DETAILS[13] = LESSON_DETAILS["fastapi-microservices-masterclass-bai-3"];
LESSON_DETAILS[21] = LESSON_DETAILS["react-19-nextjs-thuc-chien-bai-1"];
LESSON_DETAILS[22] = LESSON_DETAILS["react-19-nextjs-thuc-chien-bai-2"];
LESSON_DETAILS[31] = LESSON_DETAILS["devops-docker-k8s-cicd-bai-1"];
LESSON_DETAILS[32] = LESSON_DETAILS["devops-docker-k8s-cicd-bai-2"];

const TITLE_ALIAS_ENTRIES = Object.entries(LESSON_DETAILS).filter(([k]) => Number.isNaN(Number(k)));

export const formatEmbedVideoUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  const ytMatch = trimmed.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }
  return trimmed;
};

export const getLessonContent = (course, lesson) => {
  let baseDetail = null;
  if (lesson) {
    if (lesson.slug && LESSON_DETAILS[lesson.slug]) {
      baseDetail = { ...LESSON_DETAILS[lesson.slug] };
    } else if (lesson.id && LESSON_DETAILS[lesson.id]) {
      baseDetail = { ...LESSON_DETAILS[lesson.id] };
    } else if (course?.slug && lesson.order_index !== undefined) {
      const slugKey = `${course.slug}-bai-${Number(lesson.order_index) + 1}`;
      if (LESSON_DETAILS[slugKey]) {
        baseDetail = { ...LESSON_DETAILS[slugKey] };
      }
    }
    if (!baseDetail && lesson.title) {
      const normalized = lesson.title.toLowerCase();
      const matched = TITLE_ALIAS_ENTRIES.find(([, val]) =>
        val.content && normalized.includes("html") && val === LESSON_DETAILS["full-stack-bai-1"]
      );
      if (matched) baseDetail = { ...matched[1] };
    }
  }

  const rawVideo = lesson?.video_url || baseDetail?.video_url || "https://www.youtube.com/embed/SqcY0GlETPk";
  const formattedVideo = formatEmbedVideoUrl(rawVideo);

  if (baseDetail) {
    return {
      ...baseDetail,
      video_url: formattedVideo,
      content: (lesson?.content && lesson.content.length > 120) ? lesson.content : baseDetail.content,
      description: lesson?.description || baseDetail.description,
      objectives: lesson?.learning_objectives?.length ? lesson.learning_objectives : baseDetail.objectives,
      challenge: lesson?.challenge || baseDetail.challenge,
      tips: lesson?.tips || baseDetail.tips
    };
  }

  return {
    video_url: formattedVideo,
    objectives: lesson?.learning_objectives?.length ? lesson.learning_objectives : [
      `Nắm vững toàn bộ kiến thức trọng tâm của bài: ${lesson?.title || "Bài học"}.`,
      "Thực hành áp dụng các kỹ thuật chuyên sâu vào dự án phần mềm thực tế.",
      "Hiểu rõ các lỗi thường gặp và cách phòng tránh tối ưu khi đưa lên Production."
    ],
    content: lesson?.content || lesson?.description || `Chào mừng bạn đến với bài học "${lesson?.title || "Bài học"}" thuộc khóa học "${course?.title || "Khóa học"}". Trong bài học này, bạn sẽ được hướng dẫn chi tiết từng bước từ lý thuyết nền tảng đến thực hành thực tế. Hãy theo dõi kỹ nội dung và hoàn thành bài học để tích lũy tiến độ khóa học.`,
    code: `// ${lesson?.title || "Bài học"} - Mã nguồn minh họa thực chiến
export function executeLessonWorkflow() {
  console.log("Khởi động mô-đun bài học: ${lesson?.title || "Lesson"}");
  return { status: "success", lessonId: "${lesson?.id || 1}", timestamp: new Date().toISOString() };
}`,
    challenge: lesson?.challenge || `Thực hiện viết mã nguồn áp dụng các khái niệm vừa học trong bài "${lesson?.title || "Bài học"}" và kiểm thử kết quả trên môi trường cục bộ.`,
    tips: lesson?.tips || "Nên thực hành viết lại code bằng tay thay vì sao chép để ghi nhớ cú pháp và quy trình xử lý lỗi sâu hơn."
  };
};
