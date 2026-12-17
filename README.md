# Hà Lầm Smart Community 2.9
Cập nhật GitHub hiện tại, giữ Supabase và Vercel. Chủ sở hữu mặc định hoc.teacher@gmail.com. Tắt public signup trong Supabase. Không cần SETUP_TOKEN.

Gửi mật khẩu qua email cần dịch vụ Resend: thêm RESEND_API_KEY và MAIL_FROM (địa chỉ gửi thuộc miền đã xác minh trên Resend; địa chỉ thử nghiệm chỉ gửi được đến email tài khoản Resend theo giới hạn dịch vụ). Chọn Production và redeploy. Không đưa khóa lên GitHub. Nếu thiếu cấu hình, ứng dụng báo rõ và không đổi mật khẩu. Sau khi gửi thành công, đăng nhập bằng mật khẩu tạm trong email và đổi mật khẩu. Nếu gửi lỗi có thể thử lại sau 5 phút. Không tự reset Super Admin đã kích hoạt; dùng Quên mật khẩu. Không gửi mật khẩu trong API response.

Kết nối PostgreSQL giữ nguyên V2.8; cần SUPABASE_DB_CA chính thức để xác minh TLS Pooler trước khi dùng dữ liệu thật. Chưa kiểm thử trực tuyến hoặc build. Email chứa mật khẩu tạm có rủi ro, nên xóa thư sau khi đổi mật khẩu.
