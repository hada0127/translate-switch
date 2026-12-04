# Translate Switch - Công tắc dịch — Thông tin trên Cửa hàng Chrome trực tuyến (Tiếng Việt)

## Summary (≤132 chars)
Chỉ dịch ngôn ngữ bạn chọn bằng trình dịch trên thiết bị của Chrome. Nhấn ⌘K / Ctrl+K để bật/tắt; di chuột để xem bản gốc.

## Description
Translate Switch chỉ thay các câu bằng tiếng nước ngoài trên trang thành ngôn ngữ của bạn và giữ nguyên mọi thứ khác. Tiện ích không tải lại hay hiển thị lại trang; bạn có thể dùng trình dịch tích hợp của Chrome trên thiết bị hoặc công cụ Claude hay Codex CLI tùy chọn.

Nhấn ⌘K (Mac) / Ctrl+K (Windows) để bật hoặc tắt bản dịch cho trang bạn đang đọc. Khi công tắc đã có trên trang, bạn không cần nhấp vào biểu tượng trên thanh công cụ.

Tính năng
- Phím tắt ⌘K (Mac) / Ctrl+K (Windows) bật/tắt bản dịch tức thì; hoạt động với mọi bố cục bàn phím.
- (công cụ tích hợp) Dịch trên thiết bị (Translator API tích hợp của Chrome). Không có nội dung trang nào được gửi đến máy chủ.
- Khi dùng công cụ Claude hoặc Codex CLI, văn bản của các trang cần dịch được gửi tới Anthropic hoặc OpenAI qua CLI đã cài trên máy tính này, theo điều khoản của nhà cung cấp. Việc lưu giữ và sử dụng tuân theo điều khoản và chính sách quyền riêng tư của nhà cung cấp đó.
- Văn bản đã dịch được tô nền nhạt và gạch chân chấm; di chuột lên để xem bản gốc cùng ngôn ngữ được phát hiện.
- Ngôn ngữ nguồn: tự động phát hiện hoặc một ngôn ngữ cố định. Ngôn ngữ đích: bất kỳ ngôn ngữ nào trong 39 ngôn ngữ Chrome hỗ trợ (mặc định là ngôn ngữ trình duyệt).
- Bật theo từng trang web, hoặc cho phép tất cả trang web một lần. Tự động dịch khi mở trang chỉ áp dụng cho các trang web bạn đã thiết lập; trên trang web mới, công tắc chỉ được gắn vào và bạn bật bản dịch bằng ⌘K / Ctrl+K hoặc công tắc.
- Nút công tắc có thể di chuyển và ẩn; màu tô sáng có thể tùy chỉnh.
- Giao diện có 40 ngôn ngữ.

Lần đầu sử dụng (công cụ tích hợp)
1. Nhấp vào biểu tượng và tải mô hình dịch một lần bằng “Tải mô hình” (mỗi cặp ngôn ngữ một lần; dùng chung trong toàn bộ Chrome).
2. Nhấp “Bật” (hoặc nhấn ⌘K / Ctrl+K) để dịch trang hiện tại. Hãy cho phép truy cập trang web nếu bạn muốn công tắc tự động gắn vào ở lần truy cập sau.
3. Trên mỗi trang web mới, Chrome yêu cầu một lần nhấp trong trang trước lần dịch đầu tiên; hãy nhấn công tắc khi nó hiển thị “Nhấp để dịch”.

Thiết lập CLI tùy chọn (Mac và Windows)
Tự cài đặt và đăng nhập Claude Code hoặc Codex CLI, rồi chọn trong Tùy chọn. Cho phép quyền nativeMessaging tùy chọn, tải xuống và chạy trình cài đặt máy chủ được hiển thị tại đó. Tiện ích không phân phối CLI hay yêu cầu khóa API. Chuyển về công cụ tích hợp sẽ xóa quyền này. Để gỡ máy chủ, chạy trình cài đặt Mac với --uninstall hoặc trình cài đặt Windows với -Uninstall.
Đã xác minh với Claude Code 2.1.336 và Codex CLI 0.172.0. Các phiên bản khác có thể hoạt động khác; hãy kiểm tra lại hoạt động và khả năng cách ly sau khi đổi phiên bản. Nhật ký máy chủ chỉ ghi thời gian, công cụ, mã thoát và loại lỗi cố định, không ghi đầu ra CLI.

Quyền
- storage: lưu cài đặt của bạn.
- activeTab, scripting: gắn công tắc vào thẻ mà bạn đã nhấp vào biểu tượng.
- Quyền truy cập trang web (không bắt buộc): chỉ với các trang web bạn cho phép rõ ràng, để công tắc có thể tự động gắn vào lần sau.
- nativeMessaging tùy chọn: chỉ yêu cầu khi chọn công cụ CLI, để giao tiếp với máy chủ cục bộ đã cài đặt.

Yêu cầu Chrome 138 trở lên. Chất lượng bản dịch phụ thuộc vào công cụ đã chọn.
