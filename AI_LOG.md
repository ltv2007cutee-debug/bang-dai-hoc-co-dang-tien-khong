# Nhật ký dùng AI

Theo syllabus BIM4014: dùng AI mà không giải trình sẽ nhận điểm 0. Mọi chỗ dùng AI đều ghi ở đây, kể cả khi không có lỗi.

Rubric tiêu chí 2 (20%) yêu cầu ít nhất 2 lỗi do AI tạo ra, phân tích được nguyên nhân gốc (dữ liệu hoặc giải thuật) và cách tự sửa.

## Mẫu một mục

| Trường | Nội dung |
| --- | --- |
| Ngày | |
| Người ghi | |
| Công cụ AI | |
| Việc nhờ AI | |
| AI đưa ra gì | |
| Lỗi phát hiện | (không có thì ghi "không") |
| Nguyên nhân gốc | |
| Cách sửa và kiểm chứng | |
| File / commit liên quan | |

---

## 001 · Thu thập dữ liệu TopCV

| Trường | Nội dung |
| --- | --- |
| Ngày | 25/12/2026 |
| Người ghi | Vy |
| Công cụ AI | Claude |
| Việc nhờ AI | Viết script chạy trong trình duyệt để lấy danh sách tin tuyển dụng trên TopCV |
| AI đưa ra gì | Script gửi nhiều request song song (5 luồng, nghỉ 0,3 giây) |
| Lỗi phát hiện | TopCV trả lỗi 429 (Too Many Requests) và chặn tạm thời |
| Nguyên nhân gốc | Gửi request quá dày, vượt giới hạn tốc độ của website |
| Cách sửa và kiểm chứng | Giảm còn 1 luồng, nghỉ 3 giây giữa các trang, tự nghỉ 60 giây khi gặp 429. Chạy lại không còn bị chặn |
| File / commit liên quan | data/crawl_topcv.js |

## 002 · Mất dữ liệu khi đóng tab

| Trường | Nội dung |
| --- | --- |
| Ngày | 25/12/2026 |
| Người ghi | Vy |
| Công cụ AI | Claude |
| Việc nhờ AI | (tiếp mục 001) |
| AI đưa ra gì | Script chỉ giữ dữ liệu trong bộ nhớ của tab |
| Lỗi phát hiện | Tab bị đóng giữa chừng, mất khoảng 1.700 tin đã lấy |
| Nguyên nhân gốc | Không lưu tạm ra nơi bền vững |
| Cách sửa và kiểm chứng | Thêm lưu tạm vào localStorage sau mỗi 10 trang, chạy lại tiếp được từ trang đã lưu |
| File / commit liên quan | data/crawl_topcv.js |

## 003 · Hàm tách lương (cần kiểm tra)

| Trường | Nội dung |
| --- | --- |
| Ngày | 25/12/2026 |
| Người ghi | An |
| Công cụ AI | Claude |
| Việc nhờ AI | Viết bản đầu của `parse_salary()` và các ca kiểm tra |
| AI đưa ra gì | data/parse_salary.py |
| Lỗi phát hiện | (An điền sau khi chạy trên dữ liệu thật và kiểm tra tay 50 tin) |
| Nguyên nhân gốc | |
| Cách sửa và kiểm chứng | |
| File / commit liên quan | data/parse_salary.py |
