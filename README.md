# TH03 — Ứng dụng quản lý công việc lưu SQLite cục bộ

Ứng dụng quản lý công việc ngoại tuyến trên thiết bị sử dụng `expo-sqlite`, hỗ trợ thêm, đọc, sửa, xóa (`CRUD`), đánh dấu hoàn thành, tìm kiếm, chống trùng tên/chuỗi rỗng/quá dài và lưu bền vững qua các lần đóng/mở ứng dụng[cite: 3, 4].

## 1. Cấu trúc thư mục

- `App.js`: Điều phối giao diện, form thêm/sửa, tìm kiếm, trạng thái `loading`/`busy`/`error`/`feedback` và danh sách `FlatList`[cite: 3, 4].
- `src/db/tasksDb.js`: Mở CSDL `th03_tasks.db` bằng `SQLite.openDatabaseAsync()`, tạo bảng `tasks (id, title, completed, created_at)`, kiểm tra hợp lệ/trùng lặp và thực thi truy vấn tham số hóa (`?`)[cite: 4].
- `src/components/TaskRow.js`: Hiển thị từng dòng công việc, checkbox hoàn thành và nút Sửa/Xóa[cite: 4].

## 2. Hướng dẫn chạy trên Expo Go / thiết bị thật (khuyến nghị)

Tab **Web** của Expo Snack không đủ để xác nhận SQLite cục bộ và có thể bị kẹt ở màn hình `Đang mở SQLite & tải công việc...` do hạn chế WASM/OPFS của trình duyệt[cite: 4, 5]. Vì vậy, hãy kiểm thử chính thức trên thiết bị thật:

1. Mở dự án trên [snack.expo.dev](https://snack.expo.dev/) và kiểm tra `expo-sqlite` đã có trong danh sách thư viện[cite: 4, 5].
2. Cài **Expo Go** trên điện thoại Android hoặc iOS (cùng mạng Wi-Fi với máy tính, hoặc dùng chế độ kết nối phù hợp của Snack).
3. Chuyển khung xem trước sang **My Device** / quét mã QR bằng Expo Go để nạp bundle lên thiết bị[cite: 4, 5].
4. Nếu chạy dự án cục bộ bằng CLI thay vì Snack, cài thư viện bằng `npx expo install expo-sqlite` rồi mở trên thiết bị/emulator[cite: 4].
5. Khi cần kiểm thử chế độ ngoại tuyến thực sự: sau khi ứng dụng đã tải xong lần đầu, bật **Chế độ máy bay** (tắt Wi-Fi & dữ liệu di động) trên điện thoại và tiếp tục thao tác CRUD[cite: 3, 4].
6. Nếu gặp lỗi treo khi mở CSDL, mở tab **Logs** của Snack để xem thông báo lỗi và áp dụng timeout trong `getDatabase()`[cite: 4, 5].

## 3. Bảng kiểm thử (Test Cases)

| Mã TC | Nhóm kiểm thử | Thao tác thực hiện | Kết quả mong đợi |
| :--- | :--- | :--- | :--- |
| **TC-01** | Khởi tạo & đọc CSDL | Mở app trên Expo Go lần đầu | Tạo bảng `tasks`, tắt `loading`, hiển thị danh sách rỗng hoặc dữ liệu cũ nếu đã có[cite: 3, 4]. |
| **TC-02** | Thêm công việc | Nhập `"Ôn tập SQLite"`, nhấn **Thêm** | Lưu vào bảng `tasks`, truy vấn lại `loadTasks()`, hiện thông báo thành công và cập nhật bộ đếm[cite: 3, 4]. |
| **TC-03** | Chặn trùng dữ liệu | Thêm lại `"Ôn tập SQLite"` hoặc `"  ôn tập sqlite  "` | Không tạo bản ghi mới; hiển thị cảnh báo trùng tên[cite: 3, 4]. |
| **TC-04** | Rỗng / khoảng trắng | Để trống hoặc nhập `"   "`, nhấn **Thêm** | Chặn thao tác và báo lỗi bắt buộc nhập tiêu đề[cite: 4]. |
| **TC-05** | Quá độ dài | Nhập chuỗi vượt quá `120` ký tự, nhấn **Thêm** | Báo lỗi vượt quá giới hạn ký tự[cite: 4]. |
| **TC-06** | Sửa & hoàn thành | Nhấn **Sửa**, đổi tên rồi **Lưu sửa**; bấm checkbox | Cập nhật `title` hoặc `completed` trong SQLite và đồng bộ lại giao diện[cite: 3, 4]. |
| **TC-07** | Tìm kiếm | Nhập từ khóa khớp và không khớp vào ô tìm kiếm | Lọc danh sách theo thời gian thực; hiện thông báo rỗng khi không khớp[cite: 3, 4]. |
| **TC-08** | Xóa có xác nhận | Nhấn **Xóa**, chọn **Hủy** rồi thử lại chọn **Xóa** | Hủy không đổi dữ liệu; xác nhận sẽ xóa bản ghi khỏi SQLite[cite: 4]. |
| **TC-09** | Lưu bền vững (Offline) | Bật Chế độ máy bay, thoát hẳn Expo Go (force close), mở lại | Dữ liệu thêm/sửa/hoàn thành vẫn còn nguyên sau khi khởi động lại[cite: 3, 4]. |

## 4. Minh chứng kết quả kiểm thử
**Trạng thái ban đầu / danh sách sau khi thêm (TC-01, TC-02):**
<img width="338" height="701" alt="image" src="https://github.com/user-attachments/assets/9123ec4e-e04b-4725-9446-ed05a0de4407" />

— Ghi chú: ghi nhận số lượng bản ghi và bộ đếm `Hoàn thành`.

**Chặn trùng dữ liệu / thiếu dữ liệu / quá dài (TC-03, TC-04, TC-05):**
<img width="334" height="58" alt="image" src="https://github.com/user-attachments/assets/4ef25c86-771b-4795-bb47-7a91535f6435" />

— Ghi chú: hiển thị banner lỗi đỏ mà không làm hỏng danh sách hiện tại.

**Sửa, đánh dấu hoàn thành & tìm kiếm (TC-06, TC-07):**
<img width="334" height="124" alt="image" src="https://github.com/user-attachments/assets/9ffa5cfc-8723-451b-87ad-5913d54bb23d" />

— Ghi chú: xác nhận thẻ gạch ngang khi hoàn thành và lọc đúng từ khóa.

**Hộp thoại xác nhận xóa & sau khi xóa (TC-08):**
<img width="333" height="233" alt="image" src="https://github.com/user-attachments/assets/674a6c5b-dbcd-4612-ae79-188d97cc2da9" />

— Ghi chú: xác nhận bản ghi biến mất sau khi gọi lại `loadTasks()`.
