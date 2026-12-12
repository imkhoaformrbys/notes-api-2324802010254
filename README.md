# notes-api-2324802010254

Báo cáo thực hành học phần **Điện toán Đám mây** — TDMU 2026–2027

**MSSV:** 2324802010254
**Họ tên:** Huỳnh Đăng Khoa

---

## Liên kết

| Hạng mục | Đường dẫn |
|---|---|
| Báo cáo — Bài 1 | https://imkhoaformrbys.github.io/notes-api-2324802010254/#lab1 |
| Báo cáo — Bài 2 | https://imkhoaformrbys.github.io/notes-api-2324802010254/#lab2 |
| Báo cáo — Bài 3 | https://imkhoaformrbys.github.io/notes-api-2324802010254/#lab3 |
| Báo cáo — Bài 4 | https://imkhoaformrbys.github.io/notes-api-2324802010254/#lab4 |
| Báo cáo — Bài 5 | https://imkhoaformrbys.github.io/notes-api-2324802010254/#lab5 |
| Báo cáo — Bài 6 | https://imkhoaformrbys.github.io/notes-api-2324802010254/#lab6 |
| API Vercel (Bài 5–6) | https://notes-api-2324802010254.vercel.app |
| Health check (Bài 6) | https://notes-api-2324802010254.vercel.app/health |
| Status page (UptimeRobot) | `[Điền URL Status Page công khai của UptimeRobot tại đây]` |
| GitHub Actions (CI) | https://github.com/imkhoaformrbys/notes-api-2324802010254/actions |
| Container image (GHCR) | https://github.com/users/imkhoaformrbys/packages/container/package/notes-api |
| Kho mã nguồn | https://github.com/imkhoaformrbys/notes-api-2324802010254 |

---

## Mô tả các bài thực hành

### Bài 1 — Lập trình trên Máy ảo Đám mây Đầu tiên
Khởi tạo môi trường phát triển trên GitHub Codespaces, xây dựng API "Hello Cloud" trả về thông tin hệ thống dạng JSON, so sánh với máy tính cá nhân và nhận diện 5 đặc tính NIST qua thực nghiệm.

### Bài 2 — Ảo hóa, Container và Mô phỏng Trung tâm Dữ liệu
Đóng gói API thành Docker container, giới hạn tài nguyên bằng cgroups, phát hành image lên GHCR, và mô phỏng lập lịch trung tâm dữ liệu bằng CloudSim Plus với 4 kịch bản (Time-Shared và Space-Shared).

### Bài 3 — Lưu trữ Phân tán: NoSQL và Lưu trữ Đối tượng
Tích hợp MongoDB Atlas (Replica Set 3 nút, AWS Singapore) làm cơ sở dữ liệu NoSQL và Supabase Storage làm kho lưu trữ đối tượng. Xây dựng API CRUD đầy đủ có hỗ trợ tải tệp đính kèm. Đo hiệu quả chỉ mục B-tree trên bộ sưu tập 2.000 tài liệu: giảm số tài liệu duyệt từ 2.001 xuống 571 (hệ số 3,5×).

### Bài 4 — Bảo mật Ứng dụng Đám mây
Khóa API bằng ba lớp phòng thủ: quản lý bí mật qua Codespaces Secrets và Push Protection; xác thực JWT và kiểm soát truy cập theo chủ sở hữu (Owner-based Access Control), băm mật khẩu bcrypt, chống NoSQL injection, kiểm soát tần suất Rate Limiting và tiêu đề HTTP Helmet; quét lỗ hổng mã nguồn và container image (node:22-alpine vs node:22 full); đánh giá rủi ro cấu hình mạng Network Access 0.0.0.0/0 trên Atlas.

### Bài 5 — Triển khai qua các Mô hình Dịch vụ: PaaS, IaaS, SaaS
Thiết lập kiểm thử tự động không phụ thuộc DB với `node:test` và `supertest`, tích hợp quy trình CI trên GitHub Actions; triển khai ứng dụng lên nền tảng PaaS/Serverless Vercel (`api/index.js`, `vercel.json` vùng Singapore `sin1`) kết nối tái sử dụng tới MongoDB Atlas; đo độ trễ khởi động lạnh (cold start) và hoàn thiện ma trận trách nhiệm chia sẻ giữa IaaS, PaaS/FaaS, DBaaS và SaaS.

### Bài 6 — Giám sát, chịu lỗi và đảm bảo chất lượng dịch vụ
Gắn "giác quan" cho hệ thống qua endpoint `/health` (trả `200 ok` hoặc `503 degraded` khi mất DB), áp dụng thử lại kết nối có lùi thời gian (exponential backoff) trong `src/db.js` và suy giảm có kiểm soát (graceful degradation) trong `api/index.js`. Thu thập số đo Prometheus (`prom-client`, `/metrics`) và trực quan hóa 4 panel (lưu lượng, độ trễ p95, tỉ lệ lỗi 5xx, bộ nhớ tiến trình) trên Grafana qua `docker-compose.yml`. Kiểm thử tải bằng `k6` (`monitoring/load.js`) so sánh Compose và Vercel theo ngưỡng SLO, kết hợp giám sát uptime bên ngoài bằng UptimeRobot và diễn tập sự cố đo MTTD/MTTR.

---