# IT Blog - Nền Tảng Mạng Xã Hội Tri Thức Kỹ Thuật, Lộ Trình Lập Trình Viên & Tuyển Dụng IT

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19.0+-61DAFB.svg?style=flat&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.0+-646CFF.svg?style=flat&logo=vite&logoColor=white)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4.0-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![DaisyUI](https://img.shields.io/badge/DaisyUI-v5.0-5A0EF8.svg?style=flat&logo=daisyui&logoColor=white)](https://daisyui.com)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16+-336791.svg?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Gemini AI](https://img.shields.io/badge/Google%20Gemini-3.8%20Flash-4285F4.svg?style=flat&logo=google&logoColor=white)](https://ai.google.dev)
[![Tests](https://img.shields.io/badge/Pytest-100%25%20Passed-brightgreen.svg?style=flat&logo=pytest&logoColor=white)](https://docs.pytest.org)

> **IT Blog** là nền tảng mạng xã hội tri thức công nghệ thông tin toàn diện và hiện đại nhất dành cho kỹ sư phần mềm, lập trình viên và sinh viên ngành CNTT. Hệ thống tích hợp đầy đủ các phân hệ chia sẻ bài viết kỹ thuật chuẩn Markdown, hệ thống bình luận lồng cấp đa tầng, lộ trình nghề nghiệp (Career Roadmaps), khóa học chuyên sâu, trắc nghiệm công nghệ tạo đề bằng AI, bảng tin việc làm IT, sự kiện hội thảo, trung tâm kiểm duyệt Admin 12 phân hệ và bộ động cơ cào tin tức kỹ thuật tự động lưu trữ hơn **2.620+ bài viết thực tế**.

---

## 📑 Bảng Mục Lục

1. [Điểm Nổi Bật & Công Nghệ Nền Tảng](#-điểm-nổi-bật--công-nghệ-nền-tảng)
2. [Cấu Trúc Thư Mục Dự Án](#-cấu-trúc-thư-mục-dự-án)
3. [Tổng Hợp 15 Phân Hệ Nghiệp Vụ (183 Tính Năng)](#-tổng-hợp-15-phân-hệ-nghiệp-vụ-183-tính-năng)
4. [Hướng Dẫn Cài Đặt & Khởi Chạy Hệ Thống](#-hướng-dẫn-cài-đặt--khởi-chạy-hệ-thống)
5. [Tài Khoản Thử Nghiệm & Phân Quyền](#-tài-khoản-thử-nghiệm--phân-quyền)
6. [Tài Liệu API & Kiểm Thử Tự Động](#-tài-liệu-api--kiểm-thử-tự-động)
7. [Các Lệnh Git Commit & Push](#-các-lệnh-git-commit--push)

---

## 🛠️ Điểm Nổi Bật & Công Nghệ Nền Tảng

### 1. Kiến trúc Frontend (Client-side)
- **Framework**: **React 19** với Single Page Application (SPA) siêu tốc, quản lý vòng đời tối ưu không giật lag.
- **Build Tool**: **Vite 8** biên dịch chỉ trong ~1.09s, hỗ trợ Hot Module Replacement (HMR).
- **Styling**: **Tailwind CSS v4** kết hợp hệ thống component **DaisyUI v5** hỗ trợ chuyển đổi Dark/Light mode tức thì.
- **Biên tập nội dung**: Trình soạn thảo Markdown chuyên nghiệp hỗ trợ highlight cú pháp code đa ngôn ngữ (Prism / highlight.js), xem trước thời gian thực (Live Preview).
- **Giao diện quản trị viên**: Thanh điều hướng tab Moderation dạng viên thuốc co giãn đa tầng (**Responsive Wrapped Pill Tab Navigation**) hiển thị trọn vẹn 12 phân hệ quản trị không bị khuất hoặc tràn viền màn hình.

### 2. Kiến trúc Backend (Server-side)
- **Framework**: **FastAPI (Python 3.11+)** xử lý bất đồng bộ (Asynchronous ASGI), kiểm tra kiểu dữ liệu chặt chẽ qua **Pydantic v2**.
- **ORM & Database**: **SQLAlchemy 2.0 ORM** kết nối **PostgreSQL** hiệu năng cao, tích hợp **Cơ chế Tự động Dự phòng SQLite (Automatic SQLite Failover Engine)** đảm bảo API không bao giờ bị gián đoạn nếu xảy ra sự cố cơ sở dữ liệu cục bộ.
- **Bảo mật & Phân quyền**: Xác thực chuẩn **OAuth2 JWT Access & Refresh Token**, bảo vệ mật khẩu bằng **Passlib (Bcrypt)**, phân quyền vai trò dựa trên vai trò (**RBAC**: Admin, Moderator, User).
- **Rate Limiting Middleware**: Kiểm soát tần suất truy cập API ngăn chặn tấn công DDoS và brute-force.

### 3. Thuật toán Đề xuất Cá nhân hóa Đa tín hiệu (TikTok & Facebook Inspired)
- **Thu thập tín hiệu ngầm thời gian thực (Realtime Telemetry)**: Đo lường chính xác thời gian dừng lại đọc (**Dwell Time** 15s, 30s, 60s đọc sâu) và độ sâu cuộn trang (**Scroll Depth** >= 75%) để nhận diện sở thích kỹ thuật ngay cả khi người dùng không bấm Like.
- **Mô hình Chấm điểm Đa nhân tố (Multi-Factor Scoring)**:
  - Điểm tương thích chuyên mục & thẻ tag (Category & Tag Affinity Vector).
  - Điểm quan hệ tác giả (Author Affinity & Following).
  - Tín hiệu tương tác cộng đồng (Lượt xem, thích, bình luận, lưu bài, chia sẻ liên kết).
  - Đà tăng trưởng nóng trong 72h (**Viral Momentum Boost**).
  - Trọng số suy giảm theo thời gian (**Hacker News Gravity Decay**): `Score / (hours_old + 2.0)^1.12`.
- **Cơ chế Khám phá Độc lập (Serendipity & Exploration)**: Tự động chèn 10-15% bài viết chất lượng cao từ các công nghệ mới nhằm mở rộng kiến thức và phá vỡ bẫy lặp thông tin (**Filter Bubble**).
- **Tái xếp hạng Đa dạng hóa (MMR Diversity Re-ranking)**: Chống nhàm chán bằng cách tự động giãn cách các bài viết cùng tác giả hoặc cùng chuyên mục, đồng thời hạ điểm bài viết đã đọc kỹ để Newfeed luôn mang lại trải nghiệm mới lạ.

### 4. Tích hợp Trí Tuệ Nhân Tạo (Gemini Interactions API)
- Tích hợp **Google Gemini 3.8 Flash** qua `v1beta/interactions`, dùng header `x-goog-api-key` và revision `2026-05-20`; hỗ trợ xoay vòng Multi-Key Pool khi chạm giới hạn hạn mức.
- Ứng dụng AI:
  - Tự động kiểm duyệt nội dung độc hại, spam và phát hiện vi phạm bản quyền.
  - Tóm tắt bài viết tự động, đề xuất tiêu đề và thẻ tag kỹ thuật.
  - Tạo giọng đọc tiếng Việt tự nhiên cho bài viết bằng Gemini TTS (`gemini-3.8-flash-tts`), phát và điều khiển audio ngay trên trang.
  - Động cơ sinh đề trắc nghiệm lập trình tự động (**AI Quiz Generator**) theo ngôn ngữ và độ khó.

### 4. Động cơ Thu thập Tin tức Kỹ thuật Đa luồng (Crawler Engine)
- Tự động cào và cập nhật tin tức từ các nguồn uy tín toàn cầu và Việt Nam: **Dev.to**, **FreeCodeCamp**, **GitHub Engineering Blog**, **Hacker News**, **AWS Architecture Blog**, **VnExpress Số Hóa**.
- Cơ chế lọc bài viết trùng lặp (Duplicate hashing), tự động phân loại chuyên mục và gán thẻ tag theo từ khóa thông minh.
- Chế độ tự động xuất bản (**Auto-publish**) đưa bài viết mới cào trực tiếp lên Newfeed mà không cần phê duyệt thủ công.
- Hiện lưu trữ và lập chỉ mục hơn **2.620+ bài viết kỹ thuật thực tế**.

---

## 📁 Cấu Trúc Thư Mục Dự Án

```text
IT_blog/
├── backend/                             # Ứng dụng Backend FastAPI
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/                      # Các router API nghiệp vụ
│   │   │       ├── ads.py               # Quản lý chiến dịch quảng cáo & tài trợ
│   │   │       ├── auth.py              # Đăng ký, đăng nhập JWT, phiên làm việc
│   │   │       ├── comments.py          # Bình luận lồng cấp, phản hồi, kiểm duyệt
│   │   │       ├── courses.py           # Khóa học kỹ thuật, bài giảng
│   │   │       ├── crawler.py           # Thu thập tin tức RSS/Atom & tự động xuất bản
│   │   │       ├── events.py            # Sự kiện công nghệ, hội thảo trực tuyến
│   │   │       ├── jobs.py              # Bảng tin tuyển dụng việc làm IT
│   │   │       ├── moderation.py        # Trung tâm kiểm duyệt & audit logs
│   │   │       ├── posts.py             # CRUD bài viết, ghim, thích, bookmark
│   │   │       ├── quiz.py              # Ngân hàng trắc nghiệm & sinh đề bằng AI
│   │   │       ├── recommendations.py   # Thuật toán gợi ý cá nhân hóa & trending
│   │   │       ├── roadmaps.py          # Lộ trình lập trình viên (Frontend, Backend, AI...)
│   │   │       └── seo.py               # Sitemap XML, Robots.txt, RSS Feed 2.0
│   │   ├── core/                        # Cấu hình hệ thống, database, rate limiter, security
│   │   ├── models/                      # SQLAlchemy ORM models (User, Post, Comment...)
│   │   ├── schemas/                     # Pydantic v2 schemas xác thực dữ liệu vào/ra
│   │   ├── services/                    # Tầng nghiệp vụ (Gemini AI service, crawler utils)
│   │   └── main.py                      # Điểm khởi chạy ứng dụng FastAPI & Middleware
│   ├── tests/                           # Suite kiểm thử tự động Pytest (100% passed)
│   ├── requirements.txt                 # Danh mục thư viện phụ thuộc Python
│   └── .env                             # Cấu hình biến môi trường
├── src/                                 # Ứng dụng Frontend React 19 + Vite
│   ├── components/                      # UI components tái sử dụng (Navbar, PostCard, Footer...)
│   ├── context/                         # State toàn cục (AuthContext, BlogContext, Theme...)
│   ├── data/                            # Dữ liệu khởi tạo (seedData.js, quizBank.js...)
│   ├── pages/                           # Các màn hình chức năng chính
│   │   ├── courses.jsx                  # Trang danh sách khóa học
│   │   ├── create_post.jsx              # Trang soạn thảo & xuất bản bài viết
│   │   ├── events.jsx                   # Trang sự kiện & webinar công nghệ
│   │   ├── jobs.jsx                     # Trang bảng tin tuyển dụng IT
│   │   ├── leaderboard.jsx              # Bảng xếp hạng lập trình viên & huy hiệu
│   │   ├── login.jsx / logup.jsx        # Đăng nhập / Đăng ký
│   │   ├── main_menu.jsx                # Trang chủ & Bảng tin khám phá đa chế độ
│   │   ├── moderation.jsx               # Dashboard quản trị 12 tab có Cài đặt hệ thống
│   │   ├── policy.jsx                   # Trung tâm Chính sách & Pháp lý (7 phân hệ)
│   │   ├── post_detail.jsx              # Chi tiết bài viết, TOC, bình luận lồng cấp
│   │   ├── profile.jsx                  # Hồ sơ cá nhân, bookmark, bài viết tác giả
│   │   ├── quiz.jsx                     # Trắc nghiệm kiến thức & luyện đề AI
│   │   └── roadmaps.jsx                 # Bản đồ lộ trình lập trình viên tương tác
│   ├── services/                        # Giao tiếp HTTP RESTful API (api.js)
│   ├── App.jsx                          # Root router & layout chính
│   └── main.jsx                         # Điểm neo ứng dụng React DOM
├── DANH_SACH_CHUC_NANG_HE_THONG_IT_BLOG.docx # Tài liệu đặc tả 183 chức năng hoàn chỉnh
├── package.json                         # Danh mục thư viện phụ thuộc Node.js
└── README.md                            # Hướng dẫn chi tiết dự án
```

---

## 🌟 Tổng Hợp 15 Phân Hệ Nghiệp Vụ (183 Tính Năng)

Hệ thống được thiết kế theo kiến trúc module hóa với 15 phân hệ chuyên sâu:

| STT | Phân Hệ Nghiệp Vụ | Số Tính Năng | Mô Tả Trọng Tâm |
|:---:|:---|:---:|:---|
| **1** | **Kiến trúc & Công nghệ Nền tảng** | 5 | React 19, FastAPI, PostgreSQL, SQLite Failover, WebSocket realtime |
| **2** | **Xác thực & Bảo mật Tài khoản** | 6 | Đăng ký, đăng nhập JWT, đổi mật khẩu, phân quyền RBAC, demo login |
| **3** | **Soạn thảo & Quản lý Bài viết** | 16 | Trình soạn thảo Markdown, gắn thẻ tech stack, cover image, lưu nháp |
| **4** | **Chi tiết Bài viết & Trải nghiệm Đọc** | 19 | Mục lục TOC tự động, highlight code, reading progress, chia sẻ |
| **5** | **Tương tác Cộng đồng & Thảo luận** | 11 | Bình luận lồng cấp, phản hồi, thích bài/cmt, xóa cmt trực tiếp trên Newfeed |
| **6** | **Trang chủ & Bảng tin Thông minh** | 13 | 4 chế độ bảng tin, thuật toán đề xuất, trending score, admin feed operations |
| **7** | **Hồ sơ Cá nhân & Trang Tác giả** | 16 | Quản lý bài viết cá nhân, bookmark, thống kê tương tác, bio tác giả |
| **8** | **Gamification & Bảng Xếp Hạng** | 7 | Điểm uy tín (Reputation), huy hiệu kỹ thuật (Badges), vinh danh Leaderboard |
| **9** | **Nền tảng Học tập & Lộ trình IT** | 18 | Lộ trình nghề nghiệp tương tác (Roadmaps), khóa học chọn lọc |
| **10** | **Trắc nghiệm Công nghệ & Sinh đề AI** | 11 | Ngân hàng câu hỏi trắc nghiệm, giải thích đáp án, tạo đề bằng Gemini AI |
| **11** | **Bảng tin Việc làm IT & Tuyển dụng** | 13 | Lọc việc làm đa tiêu chí, ứng tuyển online, tìm kiếm vị trí công nghệ |
| **12** | **Hội thảo & Sự kiện Công nghệ** | 10 | Danh sách webinar, workshop, đăng ký tham gia sự kiện trực tuyến |
| **13** | **Hệ thống Thông báo Realtime** | 8 | Thông báo tương tác, bài viết mới, WebSocket cập nhật tức thì |
| **14** | **Trung tâm Kiểm duyệt & Quản trị Admin** | 18 | 12 Tabs Pill Navigation, Cài đặt hệ thống, Crawler tự động duyệt, Quản lý user |
| **15** | **Tối ưu SEO, Nguồn tin & Chính sách** | 12 | Sitemap XML, RSS Feed, Trang Policy 7 phân hệ, Feedback Modal, Search mở rộng |

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy Hệ Thống

### Yêu Cầu Môi Trường
- **Node.js**: Phiên bản 18.0 trở lên
- **Python**: Phiên bản 3.11 trở lên
- **Git** đã cài đặt trên máy

---

### Bước 1: Khởi động Backend FastAPI

1. Mở cửa sổ dòng lệnh (Terminal / PowerShell) và điều hướng vào thư mục backend:
   ```bash
   cd backend
   ```

2. Tạo và kích hoạt môi trường ảo Python (Virtual Environment):
   - **Trên Windows (PowerShell):**
     ```powershell
     python -m venv .venv
     .\.venv\Scripts\Activate.ps1
     ```
   - **Trên macOS / Linux:**
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```

3. Cài đặt các thư viện phụ thuộc:
   ```bash
   pip install -r requirements.txt
   ```

4. Sao chép `.env.example` thành `.env` ở thư mục gốc dự án và cấu hình các khóa API tại đó (hoặc dùng `backend/.env` khi chạy backend trực tiếp). Dùng `GEMINI_API_KEY` cho một khóa Gemini hoặc `GEMINI_API_KEYS` cho danh sách khóa phân tách bằng dấu phẩy; mô hình mặc định là `gemini-3.1-flash-lite`. Tìm GIF trong bình luận/phản hồi cần `GIPHY_API_KEY` từ trang quản lý nhà phát triển GIPHY. Không đặt khóa này trong biến frontend `VITE_*` hoặc gửi khóa lên trình duyệt. Docker Compose tự truyền các biến từ `.env` gốc vào backend.

   Đăng nhập Google cần `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` và `GOOGLE_REDIRECT_URI`. Ảnh tải lên được lưu trong `backend/uploads` (thư mục này được bind-mount vào container).

   Để tạo riêng tài khoản admin và user mà không nạp bài viết mẫu:
   ```powershell
   docker compose exec backend python -m app.scripts.seed_accounts
   ```
   Có thể đổi email, username và mật khẩu qua `FIRST_SUPERUSER_*` và `DEFAULT_USER_*` trong `.env` trước khi chạy lệnh. Mật khẩu mặc định dành riêng cho phát triển; hãy thay chúng trước khi triển khai thật.

5. Khởi chạy máy chủ Backend Uvicorn:
   ```bash
   uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   - Backend sẽ chạy tại: `http://127.0.0.1:8000`
   - Tài liệu API tương tác Swagger UI: `http://127.0.0.1:8000/docs`
   - Tài liệu API ReDoc: `http://127.0.0.1:8000/redoc`

---

### Bước 2: Khởi động Frontend React Vite

1. Mở một cửa sổ dòng lệnh thứ hai tại thư mục gốc của dự án (`IT_blog/`):
   ```bash
   npm install
   ```

2. Khởi chạy máy chủ phát triển Vite:
   ```bash
   npm run dev
   ```
   - Giao diện người dùng sẽ chạy tại: `http://localhost:5173`

---

## 🔑 Phân Quyền Vai Trò & Tài Khoản Thử Nghiệm (RBAC Matrix)

Hệ thống IT Blog áp dụng mô hình phân quyền bảo mật 4 cấp độ chặt chẽ (**Role-Based Access Control**), hỗ trợ bộ chuyển đổi đăng nhập nhanh 1-chạm (**Demo Role Switcher**) tại Modal đăng nhập và trang Login:

| Vai Trò | Tài Khoản / Demo | Mật Khẩu | Quyền Hạn Chi Tiết & Giới Hạn Nghiệp Vụ |
|:---|:---|:---|:---|
| **👑 Quản trị viên Tối cao (Admin)** | `admin@itblog.dev`<br>*(Hoặc bấm nút Demo "Admin")* | `AdminPassword123!` | • Toàn quyền truy cập tab **⚙️ Cài đặt hệ thống**.<br>• Xóa bài viết & xóa mọi bình luận trực tiếp trên Newfeed.<br>• Ghim bài viết lên đầu trang chủ Newfeed.<br>• **Độc quyền xuất dữ liệu Markdown (.md)** trên toàn hệ thống.<br>• Cấu hình cụm Gemini AI Multi-Key Pool, kích hoạt cào tin tự động.<br>• Quản lý phân quyền thành viên (Thăng/Hạ cấp Mod, Khóa tài khoản). |
| **🛡️ Kiểm duyệt viên (Moderator)** | `nam.le@techvn.io`<br>*(Hoặc bấm nút Demo "Moderator")* | `ModPassword123!` | • Truy cập phân hệ kiểm duyệt nội dung trong **⚙️ Cài đặt hệ thống**.<br>• Phê duyệt / Từ chối bài viết chờ duyệt, xử lý báo cáo vi phạm.<br>• Xóa bài viết & bình luận vi phạm trực tiếp trên Newfeed.<br>• ❌ **Không có quyền** xuất tệp Markdown (.md) (nút bị ẩn & khóa).<br>• ❌ **Không có quyền** thay đổi tham số cấu hình hệ thống toàn cục. |
| **💻 Thành viên Cộng đồng (User)** | `hoang.dev@itblog.vn`<br>*(Hoặc bấm nút Demo "User")* | `DevPassword123!` (mặc định; đổi qua `DEFAULT_USER_PASSWORD`) | • Đọc bài, viết bài kỹ thuật mới, chỉnh sửa/xóa bài của chính mình.<br>• Bình luận, phản hồi thảo luận đa cấp, xóa bình luận của chính mình.<br>• Tham gia học khóa học, đánh dấu lộ trình, làm bài thi trắc nghiệm.<br>• Ứng tuyển việc làm IT, đăng ký vé tham gia sự kiện công nghệ.<br>• ❌ **Bị chặn (403 Forbidden)** khi truy cập vào tab **Cài đặt hệ thống**.<br>• ❌ **Không thể** xóa bài viết hoặc bình luận của người khác.<br>• ❌ **Không có quyền** xuất dữ liệu Markdown (.md). |
| **🌐 Khách Vãng Lai (Guest)** | *Chưa đăng nhập* | *Không cần* | • **Xem công khai:** Danh sách bài viết, Khóa học, Lộ trình, Chủ đề trắc nghiệm, Việc làm, Sự kiện và Top 10 Bảng xếp hạng.<br>• **Tác vụ yêu cầu đăng nhập:** Bắt đầu làm bài trắc nghiệm, nộp hồ sơ xin việc, đăng ký vé sự kiện, bấm Like/Bookmark/Bình luận, Viết bài mới. |

### 📊 Bảng Đối Chiếu Ma Trận Quyền Truy Cập Nghiệp Vụ

| Phân Hệ / Thao Tác | Khách (Guest) | Thành viên (User) | Kiểm duyệt viên (Mod) | Quản trị viên (Admin) |
|:---|:---:|:---:|:---:|:---:|
| **Xem bảng tin Newfeed, bài viết chi tiết, danh mục** | ✅ Công khai | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Viết bài mới & Chỉnh sửa bài của mình** | 🔒 Yêu cầu Auth | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Xóa bài viết trực tiếp trên Newfeed** | ❌ Chặn | ❌ Chặn | ✅ Quyền Giám sát | ✅ Toàn quyền |
| **Ghim bài viết lên đầu trang chủ** | ❌ Chặn | ❌ Chặn | ✅ Quyền Giám sát | ✅ Toàn quyền |
| **Bình luận & Like bài viết** | 🔒 Yêu cầu Auth | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Xóa bình luận vi phạm của người khác** | ❌ Chặn | ❌ Chặn | ✅ Quyền Giám sát | ✅ Toàn quyền |
| **Xem danh sách Khóa học & Lộ trình** | ✅ Công khai | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Lưu tiến độ học & Đánh dấu hoàn thành bước** | 🔒 Yêu cầu Auth | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Bắt đầu làm bài Trắc nghiệm & Lưu điểm** | 🔒 Yêu cầu Auth | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Nộp CV Ứng tuyển & Lưu tin việc làm** | 🔒 Yêu cầu Auth | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Đăng ký vé Sự kiện / RSVP** | 🔒 Yêu cầu Auth | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Xem Top 10 Bảng xếp hạng uy tín** | ✅ Công khai | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Xem thứ hạng cá nhân (My Rank)** | 🔒 Yêu cầu Auth | ✅ Toàn quyền | ✅ Toàn quyền | ✅ Toàn quyền |
| **Truy cập tab ⚙️ Cài đặt hệ thống** | ⛔ Chặn 403 | ⛔ Chặn 403 | ✅ Quyền Kiểm duyệt | ✅ Toàn quyền Quản trị |
| **Xuất tài liệu định dạng Markdown (.md)** | ❌ Ẩn nút | ❌ Ẩn nút | ❌ Ẩn nút | 👑 Độc quyền Admin |

---

## 🧪 Tài Liệu API & Kiểm Thử Tự Động

Dự án duy trì tiêu chuẩn mã nguồn nghiêm ngặt, tự động kiểm tra cú pháp và logic:

1. **Kiểm tra cú pháp & Linting Frontend:**
   ```bash
   npm run lint
   ```
   *(Kết quả: 0 errors)*

2. **Kiểm tra đóng gói bản dựng Production:**
   ```bash
   npm run build
   ```
   *(Kết quả: Built thành công trong ~1.09s)*

3. **Chạy toàn bộ suite kiểm thử tự động Backend (Pytest):**
   ```bash
   backend\.venv\Scripts\pytest backend/tests
   ```
   *(Kết quả: 100% passed trên toàn bộ các phân hệ API)*

---

## 📦 Các Lệnh Git Commit & Push

Để lưu lại toàn bộ các thay đổi và đưa mã nguồn lên kho chứa Git (GitHub / GitLab / Bitbucket), bạn có thể chạy tuần tự các lệnh sau trong Terminal tại thư mục gốc dự án:

### 1. Kiểm tra danh sách tệp đã thay đổi:
```bash
git status
```

### 2. Thêm tất cả các tệp mới và chỉnh sửa vào Staging Area:
```bash
git add .
```

### 3. Thực hiện Commit với thông điệp chuẩn mực:
```bash
git commit -m "feat: synchronize 183 platform features, crawler auto-publish, feed moderation, policy hub, and update system docx"
```

### 4. Đẩy mã nguồn lên Remote Repository:
- **Nếu đang ở nhánh hiện tại (ví dụ: `feat/ui-redesign`):**
  ```bash
  git push origin feat/ui-redesign
  ```
- **Nếu muốn gộp và đẩy lên nhánh `main`:**
  ```bash
  git checkout main
  git merge feat/ui-redesign
  git push origin main
  ```

---
