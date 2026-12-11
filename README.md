# ClinicCare — Hệ thống Quản lý Đặt lịch Khám bệnh & Tra cứu (Mã đề EG01)

## Cấu trúc thư mục
- `index.html` — Ứng dụng SPA gồm 3 giao diện:
  1. **Đặt lịch khám bệnh (Client Portal)**: Form validation đầy đủ (regex SĐT Việt Nam 10 số, không chọn ngày quá khứ), tự động sinh mã `CC-XXXX-DDMMYYYY`, lưu `localStorage`, hiển thị Modal tùy chỉnh.
  2. **Tra cứu & Quản lý lịch hẹn (Admin/Search Portal)**: Bảng dữ liệu từ `localStorage`, tìm kiếm theo Mã lịch hẹn / SĐT, lọc theo Khoa / Trạng thái, đổi trạng thái trực tiếp, sắp xếp Ngày khám Tăng/Giảm dần, xuất CSV, và khu vực liên kết **Bài tập 37, 38, 39**.
  3. **Bác sĩ, Thống kê & Phiếu khám điện tử (Giao diện 3 mở rộng)**: Thống kê KPI thời gian thực, biểu đồ cột phân bố theo chuyên khoa, tra cứu & in phiếu khám điện tử, danh bạ bác sĩ chuyên khoa kèm nút đặt lịch nhanh.
- `bt39.html` — Trang chủ Bài tập 39 gồm Họ tên, Mã SV và menu liên kết đến kết quả các bài tập `T4–T8` và `K4–K8`.
- `css/style.css` — Giao diện hiện đại, Flexbox/Grid, Responsive trên Desktop / Tablet / Mobile.
- `js/app.js` — Toàn bộ logic ES6+, DOM Manipulation và LocalStorage.
- `images/` — Bộ ảnh SVG siêu nhẹ (< 2KB/ảnh) đã tối ưu cho web.

## Checklist trước khi nộp bài
1. Mở `bt39.html` và thay `[Họ và Tên Sinh Viên]`, `[Nhập MSSV của bạn]`.
2. Cập nhật đường dẫn `href` của `bt37.html`, `bt38.html` trong `index.html` và các bài `T4–T8`, `K4–K8` trong `bt39.html` (hoặc copy các file bài tập cũ của bạn vào cùng thư mục).
3. Triển khai miễn phí lên **Netlify Drop** (kéo thả thư mục `cliniccare` vào https://app.netlify.com/drop) hoặc **GitHub Pages** / **Vercel**, sau đó lấy URL nộp vào link đầu tiên của bài thi.
4. Nén toàn bộ thư mục thành file ZIP đặt tên: `MSSV_HoTen_bt40.zip`.
