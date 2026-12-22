ADDITIONAL_COURSES = [
    {
        "title": "Python trung cấp: Lập trình hướng đối tượng và ứng dụng",
        "slug": "python-trung-cap-oop-ung-dung",
        "description": "Tiếp nối Python căn bản với lập trình hướng đối tượng, module, xử lý dữ liệu và kiểm thử qua một ứng dụng quản lý kho.",
        "level": "intermediate",
        "category_name": "Backend",
        "cover_image": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=80",
        "prerequisites": "Hoàn thành Python căn bản hoặc đã biết hàm, list, dictionary, vòng lặp và đọc/ghi tệp.",
        "learning_outcomes": [
            "Thiết kế class và chọn cách đóng gói trạng thái phù hợp.",
            "Tổ chức chương trình Python thành module có thể tái sử dụng.",
            "Xử lý dữ liệu và lỗi với các cấu trúc phù hợp.",
            "Viết kiểm thử cho các hành vi chính của ứng dụng."
        ],
        "capstone_project": "Xây dựng ứng dụng quản lý kho có sản phẩm, nhập xuất, tìm kiếm, lưu dữ liệu và bộ kiểm thử.",
        "lessons": [
            {
                "title": "Class, object và đóng gói",
                "duration_minutes": 50,
                "video_url": "https://www.youtube.com/watch?v=Ej_02ICOIgs",
                "content": "Phân biệt class và object, khởi tạo trạng thái với __init__, định nghĩa phương thức và kiểm soát cách cập nhật dữ liệu. Chuyển một nhóm hàm xử lý sản phẩm thành các class có trách nhiệm rõ ràng.",
                "learning_objectives": ["Tạo class với thuộc tính và phương thức.", "Đóng gói trạng thái để bảo vệ tính nhất quán.", "Chọn class khi dữ liệu và hành vi cần đi cùng nhau."],
                "challenge": "Tạo class Product có mã, tên, giá và số lượng; kiểm tra dữ liệu không hợp lệ khi khởi tạo hoặc cập nhật.",
                "tips": "Ưu tiên thiết kế đơn giản; không tạo class nếu một hàm và cấu trúc dữ liệu đã đủ rõ."
            },
            {
                "title": "Composition, kế thừa và giao diện ổn định",
                "duration_minutes": 55,
                "video_url": "https://www.youtube.com/watch?v=Ej_02ICOIgs",
                "content": "So sánh composition và kế thừa qua các đối tượng kho hàng. Tìm hiểu cách định nghĩa hành vi dùng chung mà không tạo hệ thống phân cấp khó bảo trì.",
                "learning_objectives": ["Phân biệt composition với kế thừa.", "Chia trách nhiệm giữa các đối tượng.", "Thiết kế phương thức nhất quán cho các loại dữ liệu."],
                "challenge": "Mở rộng ứng dụng để hỗ trợ hàng tiêu dùng và hàng có hạn sử dụng mà không lặp logic nhập xuất.",
                "tips": "Chọn composition khi quan hệ là has-a; chỉ dùng kế thừa khi có thể thay thế lớp cha một cách an toàn."
            },
            {
                "title": "Module, ngoại lệ và lưu dữ liệu",
                "duration_minutes": 50,
                "video_url": "https://www.youtube.com/watch?v=_uQrJ0TkZlc",
                "content": "Tách chương trình thành module theo trách nhiệm, sử dụng import rõ ràng và xử lý ngoại lệ tại nơi có thể phục hồi. Thực hành lưu trữ dữ liệu dạng JSON với kiểm tra đầu vào.",
                "learning_objectives": ["Tổ chức package nhỏ theo chức năng.", "Phân biệt lỗi cần báo lại với lỗi có thể xử lý.", "Đọc và ghi dữ liệu JSON có kiểm tra."],
                "challenge": "Tách ứng dụng quản lý kho thành module model, storage và giao diện dòng lệnh.",
                "tips": "Tránh bắt Exception chung để tiếp tục chạy với dữ liệu sai; cung cấp thông báo đủ ngữ cảnh."
            },
            {
                "title": "Kiểm thử và hoàn thiện ứng dụng quản lý kho",
                "duration_minutes": 60,
                "video_url": "https://www.youtube.com/watch?v=1uFVr15xDGg",
                "content": "Viết unit test cho các quy tắc giá và số lượng, kiểm tra dữ liệu biên, và tách phụ thuộc lưu trữ để có thể kiểm thử độc lập.",
                "learning_objectives": ["Viết test cho trường hợp đúng và dữ liệu biên.", "Cô lập logic nghiệp vụ khỏi giao diện.", "Dùng kiểm thử để phát hiện hồi quy."],
                "challenge": "Hoàn thiện ứng dụng quản lý kho với tìm kiếm, nhập xuất, lưu dữ liệu và bộ test tự động.",
                "tips": "Mỗi test nên kiểm tra một hành vi quan sát được và không phụ thuộc thứ tự chạy."
            }
        ]
    },
    {
        "title": "Python nâng cao: Async, kiến trúc và tối ưu",
        "slug": "python-nang-cao-async-kien-truc-toi-uu",
        "description": "Đi sâu vào lập trình bất đồng bộ, cấu trúc ứng dụng, tối ưu có đo lường và triển khai chương trình Python đáng tin cậy.",
        "level": "advanced",
        "category_name": "Backend",
        "cover_image": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=800&q=80",
        "prerequisites": "Thành thạo Python trung cấp, hàm, class, module, ngoại lệ và kiểm thử.",
        "learning_outcomes": [
            "Giải thích event loop và chọn đúng tác vụ cho async.",
            "Thiết kế ranh giới module và phụ thuộc có thể kiểm thử.",
            "Đo hiệu năng trước khi tối ưu chương trình.",
            "Quản lý cấu hình, logging và lỗi khi triển khai."
        ],
        "capstone_project": "Xây dựng dịch vụ thu thập dữ liệu bất đồng bộ có giới hạn đồng thời, kiểm thử, logging và cấu hình triển khai.",
        "lessons": [
            {
                "title": "Asyncio, coroutine và event loop",
                "duration_minutes": 60,
                "video_url": "https://www.youtube.com/watch?v=t5Bo1Je9EmE",
                "content": "Tìm hiểu coroutine, await và event loop. So sánh I/O đồng bộ và bất đồng bộ, nhận diện khi nào async cải thiện khả năng xử lý đồng thời và khi nào không phù hợp.",
                "learning_objectives": ["Viết coroutine và điều phối tác vụ.", "Giải thích tác động của thao tác chặn event loop.", "Chọn async cho workload I/O-bound."],
                "challenge": "Tạo chương trình chạy nhiều tác vụ I/O giả lập đồng thời và so sánh thời gian với cách tuần tự.",
                "tips": "Không dùng async chỉ vì cú pháp; CPU-bound task cần chiến lược xử lý khác."
            },
            {
                "title": "Giới hạn đồng thời, timeout và hủy tác vụ",
                "duration_minutes": 55,
                "video_url": "https://www.youtube.com/watch?v=t5Bo1Je9EmE",
                "content": "Quản lý nhóm tác vụ, semaphore, timeout và cancellation. Xây dựng hành vi phục hồi khi một tác vụ lỗi mà không để các tác vụ còn lại chạy vô hạn.",
                "learning_objectives": ["Giới hạn số tác vụ chạy cùng lúc.", "Đặt timeout và xử lý cancellation.", "Thiết kế cleanup an toàn cho tài nguyên."],
                "challenge": "Mô phỏng pipeline xử lý nhiều công việc, giới hạn concurrency và ghi nhận các tác vụ timeout.",
                "tips": "Đặt timeout ở ranh giới I/O và luôn giải phóng tài nguyên trong finally hoặc context manager."
            },
            {
                "title": "Ranh giới kiến trúc và dependency injection",
                "duration_minutes": 55,
                "video_url": "https://www.youtube.com/watch?v=0rsXZXb3vEQ",
                "content": "Tách quy tắc nghiệp vụ khỏi giao tiếp tệp, mạng và database. Truyền dependency qua constructor hoặc tham số để kiểm thử hành vi với adapter thay thế.",
                "learning_objectives": ["Chia module theo trách nhiệm.", "Thay thế phụ thuộc bên ngoài trong test.", "Giữ logic nghiệp vụ không phụ thuộc framework."],
                "challenge": "Tái cấu trúc ứng dụng thu thập dữ liệu thành lớp nghiệp vụ, adapter nguồn dữ liệu và tầng điều phối.",
                "tips": "Tạo abstraction khi có ranh giới cần thay thế hoặc kiểm thử, không tạo interface cho mọi hàm."
            },
            {
                "title": "Profiling, logging và cấu hình triển khai",
                "duration_minutes": 65,
                "video_url": "https://www.youtube.com/watch?v=0rsXZXb3vEQ",
                "content": "Đo thời gian và bộ nhớ, tìm điểm nghẽn trước khi thay đổi thuật toán. Thêm logging có cấu trúc, cấu hình từ môi trường và kiểm tra lỗi khi khởi động.",
                "learning_objectives": ["Đọc kết quả profiling cơ bản.", "Phân biệt tối ưu đo được với phỏng đoán.", "Quản lý cấu hình và log phù hợp môi trường."],
                "challenge": "Hoàn thiện dịch vụ thu thập dữ liệu có profiling, giới hạn đồng thời, test và cấu hình chạy tách biệt.",
                "tips": "Không ghi bí mật hoặc dữ liệu nhạy cảm vào log; lưu lại baseline để so sánh sau tối ưu."
            }
        ]
    },
    {
        "title": "HTML và CSS trung cấp: Responsive và giao diện hệ thống",
        "slug": "html-css-trung-cap-responsive-giao-dien",
        "description": "Nâng cấp nền tảng HTML/CSS để xây dựng giao diện nhiều trang, responsive, accessible và dễ mở rộng.",
        "level": "intermediate",
        "category_name": "Frontend",
        "cover_image": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80",
        "prerequisites": "Biết HTML semantic, selector CSS, box model và các thuộc tính giao diện cơ bản.",
        "learning_outcomes": [
            "Xây dựng bố cục responsive bằng Flexbox, Grid và media queries.",
            "Tạo biểu mẫu HTML dễ sử dụng bằng bàn phím và công nghệ hỗ trợ.",
            "Tổ chức CSS bằng token và quy ước đặt tên nhất quán.",
            "Kiểm tra giao diện ở nhiều kích thước và trạng thái."
        ],
        "capstone_project": "Xây dựng website nhiều trang cho một sản phẩm, có trang chủ, danh sách nội dung, chi tiết và biểu mẫu liên hệ responsive.",
        "lessons": [
            {
                "title": "Responsive layout với Flexbox và CSS Grid",
                "duration_minutes": 55,
                "video_url": "https://www.youtube.com/watch?v=JJSoEo8JSnc",
                "content": "Chọn Flexbox cho bố cục một chiều và Grid cho bố cục hai chiều. Kết hợp minmax, auto-fit, đơn vị linh hoạt và media queries để xử lý thay đổi kích thước màn hình.",
                "learning_objectives": ["Chọn mô hình layout phù hợp.", "Tạo lưới tự co giãn không phụ thuộc chiều rộng cố định.", "Thiết kế từ viewport nhỏ đến lớn."],
                "challenge": "Tạo trang danh sách sản phẩm với thanh điều hướng, vùng nội dung và lưới thẻ tự điều chỉnh trên mobile.",
                "tips": "Kiểm tra nội dung dài và zoom trình duyệt; responsive không chỉ là thay đổi số cột."
            },
            {
                "title": "CSS custom properties và kiến trúc stylesheet",
                "duration_minutes": 50,
                "video_url": "https://www.youtube.com/watch?v=JJSoEo8JSnc",
                "content": "Sử dụng custom properties cho màu sắc, khoảng cách và kiểu chữ. Tách stylesheet theo thành phần hoặc trách nhiệm, kiểm soát độ đặc hiệu và tránh phụ thuộc thứ tự khó đoán.",
                "learning_objectives": ["Tạo token CSS dùng lại.", "Giảm xung đột selector và độ đặc hiệu.", "Tổ chức stylesheet để thay đổi nhất quán."],
                "challenge": "Thiết lập bộ token giao diện và áp dụng cho nút, biểu mẫu, thẻ nội dung cùng các trạng thái hover/focus.",
                "tips": "Giữ selector đủ cụ thể nhưng không lồng sâu; tránh dùng !important như cơ chế mặc định."
            },
            {
                "title": "HTML forms và khả năng truy cập",
                "duration_minutes": 55,
                "video_url": "https://www.youtube.com/watch?v=S0SAw6FZeCU",
                "content": "Kết nối label với input, chọn đúng loại trường, tổ chức nhóm điều khiển và thiết kế trạng thái focus, lỗi và trợ giúp. Rà soát khả năng thao tác chỉ bằng bàn phím.",
                "learning_objectives": ["Tạo biểu mẫu có label và thứ tự tab hợp lý.", "Trình bày trạng thái lỗi bằng văn bản rõ ràng.", "Dùng semantic HTML thay cho điều khiển tự tạo không cần thiết."],
                "challenge": "Tạo biểu mẫu đăng ký có nhóm trường, trạng thái focus dễ nhận biết và thông báo lỗi gắn với trường.",
                "tips": "Không chỉ dùng màu để báo lỗi; giữ focus indicator nhìn thấy được."
            },
            {
                "title": "Hoàn thiện website responsive nhiều trang",
                "duration_minutes": 65,
                "video_url": "https://www.youtube.com/watch?v=S0SAw6FZeCU",
                "content": "Kết hợp cấu trúc HTML semantic, component CSS dùng lại, layout responsive và biểu mẫu. Kiểm tra nhất quán giao diện, nội dung tràn và khả năng điều hướng.",
                "learning_objectives": ["Kết hợp HTML semantic và CSS có cấu trúc.", "Kiểm tra giao diện trên nhiều viewport.", "Phát hiện lỗi tương phản, focus và tràn nội dung."],
                "challenge": "Hoàn thiện website sản phẩm nhiều trang với bố cục responsive, navigation, thẻ nội dung và form liên hệ.",
                "tips": "Kiểm tra bằng bàn phím và phóng to trang trước khi coi giao diện là hoàn tất."
            }
        ]
    },
    {
        "title": "HTML và CSS nâng cao: Design system và giao diện chuyên nghiệp",
        "slug": "html-css-nang-cao-design-system",
        "description": "Thiết kế hệ thống giao diện CSS có khả năng mở rộng, đáp ứng nội dung thực tế và cân bằng accessibility, hiệu năng cùng trải nghiệm chuyển động.",
        "level": "advanced",
        "category_name": "Frontend",
        "cover_image": "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80",
        "prerequisites": "Thành thạo HTML semantic, responsive CSS, Flexbox/Grid, forms và custom properties.",
        "learning_outcomes": [
            "Xây dựng design tokens và quy ước component nhất quán.",
            "Dùng container queries và các tính năng CSS hiện đại có fallback hợp lý.",
            "Tối ưu khả năng đọc, tương phản, focus và chuyển động.",
            "Đánh giá và cải thiện giao diện bằng kiểm tra thực tế."
        ],
        "capstone_project": "Tạo design system nhỏ cùng website nhiều trang, gồm token, component, biến thể responsive và hướng dẫn sử dụng.",
        "lessons": [
            {
                "title": "Design tokens và component CSS có thể mở rộng",
                "duration_minutes": 60,
                "video_url": "https://www.youtube.com/watch?v=JJSoEo8JSnc",
                "content": "Xây dựng token cho màu, typography, spacing và radius; phân biệt token nền tảng với token theo ngữ cảnh. Thiết kế component có API rõ ràng qua class và custom properties.",
                "learning_objectives": ["Tổ chức token theo vai trò.", "Tạo component có biến thể mà không nhân bản CSS.", "Quản lý theme mà vẫn duy trì tương phản."],
                "challenge": "Tạo bộ token và component cho button, card, badge và form field với trạng thái nhất quán.",
                "tips": "Tên token nên mô tả mục đích thay vì màu sắc cụ thể để hỗ trợ theme."
            },
            {
                "title": "Container queries và layout theo nội dung",
                "duration_minutes": 55,
                "video_url": "https://www.youtube.com/watch?v=JJSoEo8JSnc",
                "content": "So sánh media queries theo viewport với container queries theo không gian thành phần. Dùng intrinsic sizing để giao diện thích nghi với độ dài nội dung và vị trí đặt component.",
                "learning_objectives": ["Chọn container query cho component độc lập.", "Dùng intrinsic sizing để giảm breakpoint cứng.", "Cung cấp fallback phù hợp cho môi trường mục tiêu."],
                "challenge": "Tạo component card hoạt động tốt trong sidebar hẹp và vùng nội dung rộng mà không phụ thuộc layout cha.",
                "tips": "Dùng progressive enhancement và kiểm thử khi nội dung thay đổi ngôn ngữ hoặc độ dài."
            },
            {
                "title": "Accessibility, focus và chuyển động an toàn",
                "duration_minutes": 55,
                "video_url": "https://www.youtube.com/watch?v=S0SAw6FZeCU",
                "content": "Đánh giá tương phản, focus visible, thứ tự đọc và trạng thái tương tác. Tôn trọng prefers-reduced-motion, giảm chuyển động không cần thiết và tránh hiệu ứng làm mất ngữ cảnh.",
                "learning_objectives": ["Thiết kế trạng thái focus nhất quán.", "Hạn chế chuyển động theo cài đặt người dùng.", "Kiểm tra tương phản và khả năng đọc trong các trạng thái."],
                "challenge": "Rà soát design system để bổ sung focus, hover, disabled và reduced-motion cho các component chính.",
                "tips": "Kiểm thử trên nội dung thật và dùng bàn phím; kiểm tra tương phản riêng cho văn bản nhỏ."
            },
            {
                "title": "Đánh giá chất lượng và hoàn thiện design system",
                "duration_minutes": 65,
                "video_url": "https://www.youtube.com/watch?v=JJSoEo8JSnc",
                "content": "Chuẩn hóa hướng dẫn dùng component, kiểm tra CSS không còn được sử dụng và theo dõi chi phí stylesheet. Hoàn thiện ví dụ responsive, trạng thái và quy tắc accessibility.",
                "learning_objectives": ["Viết hướng dẫn sử dụng component.", "Phát hiện CSS dư thừa và vấn đề cascade.", "Đánh giá giao diện bằng checklist có thể lặp lại."],
                "challenge": "Hoàn thiện design system với token, component, biến thể responsive, trang minh họa và hướng dẫn kiểm tra.",
                "tips": "Design system cần được kiểm tra trên ứng dụng sử dụng thật, không chỉ trang showcase."
            }
        ]
    }
]
