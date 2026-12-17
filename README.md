# Hà Lầm Smart Community V2.10

Cập nhật toàn bộ mã nguồn lên GitHub hiện tại. Giữ kết nối Supabase/Vercel. Không cần Resend hoặc MAIL_FROM.

Đăng ký Super Admin bằng email chủ sở hữu. Mở thư Reset password hoặc Accept invite do Supabase gửi, trên trang quản trị chọn Tự sinh mật khẩu, Sao chép mật khẩu, rồi Đặt / đổi mật khẩu. Đăng nhập lại bằng mật khẩu đã lưu. Nếu đã có thư cũ còn hiệu lực có thể dùng thư đó.

Supabase cần cho phép redirect về https://cdkpcaothang4.vercel.app/?admin=1. Không gửi mật khẩu qua email; mật khẩu được sinh trong trình duyệt sau xác minh.

Giữ các biến kết nối Supabase hiện có. Cấu hình SUPABASE_DB_CA với CA chính thức để xác minh TLS trước khi sử dụng dữ liệu thật; bản này giữ tương thích pooler của V2.9 khi chưa có CA. Chưa kiểm thử triển khai thực tế.

## 2.11
Liên kết xác minh luôn yêu cầu chuyển về https://cdkpcaothang4.vercel.app/ (không dùng PUBLIC_SITE_URL cũ). Dùng email mới nhất; email cũ không thay đổi. Trang nhận token tự mở quản trị. Nếu mẫu email Supabase có URL localhost cố định, cần dùng mẫu mặc định ConfirmationURL.
