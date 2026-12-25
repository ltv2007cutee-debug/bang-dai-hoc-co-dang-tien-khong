# Bằng đại học có đáng tiền không?

Đồ án môn Học máy trong phân tích kinh doanh (BIM4014), UEL.

App desktop (PyQt6 + MySQL) dùng tin tuyển dụng thật trên TopCV để đo giá trị của bằng đại học so với học nghề và kỹ năng, theo từng ngành.

## Cấu trúc thư mục

```
data/   crawl và làm sạch dữ liệu (parse_salary.py, notebook khám phá)
db/     MySQL: schema.sql, queries.sql, repository.py (kết nối, truy vấn)
ml/     train.py, evaluate.py, predict.py, models/*.joblib
app/    giao diện PyQt6, mỗi tab một file
config.py   tỉ lệ train/test, ngưỡng lương, K, tham số RF (live coding sửa ở đây)
AI_LOG.md   nhật ký dùng AI (bắt buộc theo syllabus)
```

## Luồng dữ liệu

1. Crawl TopCV → file CSV trong `data/raw/` (không đẩy lên Git, xem `.gitignore`)
2. Làm sạch → bảng `jobs`, `skills`, `job_skills` trong MySQL
3. Tiền xử lý: tách lương, chuẩn hóa kinh nghiệm và học vấn, chia train/test **trước** khi chuẩn hóa
4. Train và so sánh model với baseline
5. Lưu model `.joblib`
6. App PyQt6 load model, nhận input, kiểm tra lỗi, dự đoán

## Cài đặt

```
pip install pandas scikit-learn joblib pymysql pyqt6 matplotlib
```

Tạo file `.env` (không commit) chứa thông tin kết nối MySQL:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=dang_bang
```

Tạo CSDL: chạy `db/schema.sql` trong MySQL Workbench.

## Phân công

| Người | Thuật toán phụ trách | Phần khung code giữ |
| --- | --- | --- |
| Vy | Linear regression (năm hoàn vốn) | Nhóm trưởng, chủ repo GitHub, dữ liệu sạch (cùng An) |
| An | Random Forest (giá trị bằng theo ngành) | Khung app PyQt6, đóng gói .exe |
| Bách | Logistic regression (việc trên 15 tr) | db/repository.py: kết nối MySQL, truy vấn |
| Như | KNN + K-means (tin giống nhất, nhóm việc) | Tổng hợp AI_LOG.md |

Ai trình bày phần nào thì tự làm slide phần đó.

Ai cũng phải tự giải thích được toàn bộ luồng dữ liệu ở trên.

## Quy tắc commit

- Mỗi việc một commit, message nói rõ đã làm gì: `data: thêm parse_salary và 50 ca kiểm tra`
- Code có dùng AI thì ghi vào `AI_LOG.md` trong cùng commit
