# Hà Lầm Smart Community V2.10

Cập nhật toàn bộ mã nguồn lên GitHub hiện tại. Giữ kết nối Supabase/Vercel. Không cần Resend hoặc MAIL_FROM.

Đăng ký Super Admin bằng email chủ sở hữu. Mở thư Reset password hoặc Accept invite do Supabase gửi, trên trang quản trị chọn Tự sinh mật khẩu, Sao chép mật khẩu, rồi Đặt / đổi mật khẩu. Đăng nhập lại bằng mật khẩu đã lưu. Nếu đã có thư cũ còn hiệu lực có thể dùng thư đó.

Supabase cần cho phép redirect về https://cdkpcaothang4.vercel.app/?admin=1. Không gửi mật khẩu qua email; mật khẩu được sinh trong trình duyệt sau xác minh.

Giữ các biến kết nối Supabase hiện có. Cấu hình SUPABASE_DB_CA với CA chính thức để xác minh TLS trước khi sử dụng dữ liệu thật; bản này giữ tương thích pooler của V2.9 khi chưa có CA. Chưa kiểm thử triển khai thực tế.

## 2.11
Liên kết xác minh luôn yêu cầu chuyển về https://cdkpcaothang4.vercel.app/ (không dùng PUBLIC_SITE_URL cũ). Dùng email mới nhất; email cũ không thay đổi. Trang nhận token tự mở quản trị. Nếu mẫu email Supabase có URL localhost cố định, cần dùng mẫu mặc định ConfirmationURL.

## V2.12
Super Admin tạo tài khoản khu phố bằng tên đăng nhập và mật khẩu (ít nhất 12 ký tự). Supabase Auth sử dụng địa chỉ nội bộ @accounts.halam.invalid, không gửi thư. Đăng nhập bằng tên ngắn; tài khoản email cũ vẫn dùng được. Quên mật khẩu khu phố: Super Admin reset. Không cần migration hay biến môi trường mới.

## V2.13
Super Admin tạo tối đa 5 tài khoản khu phố, kể cả tài khoản bị khóa. Giới hạn kiểm tra phía máy chủ trong giao dịch có khóa advisory hiện hữu. Không tính Super Admin. Không cần migration.

## V2.14
Admin khu phố dùng ngay mật khẩu do Super Admin cấp. API status tự bỏ cờ đổi mật khẩu cũ cho tài khoản local đang hoạt động, không thay đổi quyền super hoặc tài khoản bị khóa.

## V2.15
Admin khu phố không có giao diện tự đặt/đổi mật khẩu; API change chỉ dành cho Super Admin. Super Admin vẫn reset mật khẩu từng tài khoản.
