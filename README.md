# Việc yêu cầu tiếng Anh, tiếng Trung đang được trả cao hơn bao nhiêu?

Đồ án môn Học máy trong phân tích kinh doanh (BIM4014), UEL.

App desktop (PyQt6 + MySQL) dùng tin tuyển dụng thật trên JobsGO (bổ sung bộ VietJobs) để đo khoảng chênh lương giữa việc yêu cầu tiếng Anh, tiếng Trung và việc không yêu cầu ngoại ngữ.

> Đề cũ "Bằng đại học có đáng tiền không?" (dữ liệu TopCV) đã bỏ từ 27/12/2026. Các mục 001–004 trong AI_LOG.md thuộc đề cũ, giữ lại làm lịch sử.

## Câu hỏi và thuật toán

| Câu hỏi | Thuật toán | Phụ trách |
| --- | --- | --- |
| Việc yêu cầu tiếng Trung, tiếng Anh trả cao hơn bao nhiêu triệu? (kết quả chính) | Linear Regression | Vy |
| Thị trường có mấy nhóm việc cần ngoại ngữ? | K-means | Vy |
| Hồ sơ này có bao nhiêu % đạt việc từ 15 triệu? | Logistic Regression | Như |
| SVM có dự đoán việc từ 15 triệu tốt hơn Logistic không? | SVM | An |
| Tin tuyển dụng thật nào giống hồ sơ của tôi nhất? | KNN | Bách |

Lưu ý khi kết luận: chỉ nói "việc yêu cầu tiếng Trung trả cao hơn", không nói "học tiếng Trung thì tăng lương" (tương quan, không phải nhân quả).

## Cấu trúc thư mục

```
data/jobsgo/   crawl JobsGO, file CSV (CSV không đẩy lên Git)
data/          parse_salary.py, code tạo cột ngoai_ngu, nhom_nganh, vung
db/            schema.sql (bảng jobs, predictions, crawl_log)
ml/            notebook và code train, models/*.joblib
app/           giao diện PyQt6 (main.py, db.py)
AI_LOG.md      nhật ký dùng AI (bắt buộc theo syllabus)
```

## Luồng dữ liệu

1. Crawl JobsGO (mục tiếng Trung, tiếng Anh, việc chung) → `data/jobsgo/jobsgo_jobs.csv`
2. Nạp vào MySQL → bảng `jobs`
3. Làm sạch: tách lương, tạo cột ngoại ngữ, ngành, vùng
4. Chia train/test **trước** khi chuẩn hóa (tránh data leakage)
5. Train, so với baseline (lương giữa), lưu model `.joblib`
6. App PyQt6 đọc MySQL, load model, nhận hồ sơ và dự đoán

## Cài đặt

```
pip install pandas scikit-learn joblib pymysql python-dotenv pyqt6 matplotlib
```

Tạo file `.env` (không commit) chứa thông tin kết nối MySQL:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=luong_ngoai_ngu
```

Tạo CSDL: chạy `db/schema.sql` trong MySQL Workbench. Chạy app: `python app/main.py`

## Phân công

| Người | Thuật toán | Phần khung code giữ |
| --- | --- | --- |
| Vy | Linear Regression, K-means | ml/model_a.py, repo GitHub, nhóm trưởng |
| An | SVM | Crawler JobsGO, db/ (schema, nạp dữ liệu) |
| Bách | KNN | App PyQt6, parse_salary() |
| Như | Logistic Regression | ml/model_b.py, cột ngoại ngữ/ngành/vùng, tổng hợp AI_LOG |

Chi tiết công việc và hạn: sheet "ML_Học máy" của nhóm.

## Quy tắc commit

- Mỗi việc một commit, message nói rõ đã làm gì, ví dụ: `data: sửa parse_salary cho định dạng JobsGO`
- Code có dùng AI thì ghi vào AI_LOG.md trong cùng commit
