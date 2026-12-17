# HÀ LẦM SMART COMMUNITY 2.2
Khu phố Cao Thắng 4 – phường Hà Lầm.
## Cài đặt một lần (người triển khai)
1. Tạo dự án Supabase. Không cần chạy SQL hay tạo user thủ công nếu dùng trình thiết lập.
2. Đưa mã nguồn lên GitHub, import vào Vercel (Vite).
3. Trong Vercel Settings > Environment Variables, thêm 5 biến:
- VITE_SUPABASE_URL: Project URL
- VITE_SUPABASE_ANON_KEY: publishable hoặc anon key
- SUPABASE_SERVICE_ROLE_KEY: service_role (chỉ máy chủ)
- DATABASE_URL: chuỗi kết nối PostgreSQL Session pooler (Connect trong Supabase), điền mật khẩu database; không dùng transaction pooler.
- SETUP_TOKEN: mã ngẫu nhiên bí mật ít nhất 24 ký tự.
4. Deploy, mở https://TEN-WEBSITE.vercel.app/?setup=1, nhập mã thiết lập, email và mật khẩu ít nhất 12 ký tự. Nhấn Khởi tạo ứng dụng. Sau đó đăng nhập quản trị ngay website.
5. Tắt public signup trong Supabase Authentication. Xóa SETUP_TOKEN, DATABASE_URL và SUPABASE_SERVICE_ROLE_KEY khỏi Vercel rồi redeploy để vô hiệu hóa thiết lập.
6. Kiểm thử đăng ký trên điện thoại và quản trị trên máy khác trước khi bàn giao. Không gửi khóa bí mật cho người dùng.
## Bàn giao
Chỉ cần URL, QR chung và email/mật khẩu quản trị. Trang chủ có nút Đăng nhập quản trị. Quản trị viên thêm sửa xóa lịch, lọc theo thời gian, tìm người đăng ký, xuất Excel, in, tải bản sao JSON, đổi mật khẩu.
## Giới hạn
Đã bổ sung phục hồi JSON, điểm danh, thông báo, đổi logo qua URL HTTPS và yêu cầu email đặt lại mật khẩu. Cấu hình URL chuyển hướng trong Supabase Authentication > URL Configuration trùng URL Vercel. Chưa kiểm thử triển khai thực tế. Bản sao JSON chứa thông tin cá nhân, phải lưu an toàn. Nếu đã tạo cơ sở dữ liệu V2.0/V2.1, chạy migration-v22.sql một lần trước khi dùng tài khoản cũ.

## V2.3 – triển khai mới
Dùng dự án Supabase mới (không chạy schema.sql trước). Thêm SUPER_ADMIN_EMAIL (email của người triển khai), PUBLIC_SITE_URL (URL HTTPS Vercel, không dấu / cuối) vào biến môi trường máy chủ. Tắt đăng ký Auth công khai; cấu hình Site URL và redirect URL cho email mời. Mở website với ?setup=1, nhập email đã cấu hình và SETUP_TOKEN. Mở email mời, đặt mật khẩu tại trang quản trị. Super Admin tạo tài khoản khu phố và reset/khóa tại trang quản trị. Không chia sẻ khóa thiết lập. Bản này chưa hỗ trợ di chuyển cơ sở dữ liệu cũ.
