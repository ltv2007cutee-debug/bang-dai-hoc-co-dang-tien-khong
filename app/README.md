# app/

Giao diện PyQt6. Người giữ: Vy.

- `main.py`: cửa sổ chính, 3 tab (ước lượng lương, tin giống hồ sơ, xác suất từ 15 triệu) + tab Dữ liệu để kiểm tra kết nối MySQL
- `db.py`: kết nối MySQL (đọc `.env`); nếu chưa có MySQL thì đọc tạm `data/jobsgo/jobsgo_jobs.csv`

Chạy: `python app/main.py`

Việc còn lại: mỗi tab có dòng `TODO` chỉ chỗ gắn model `.joblib` của người phụ trách.
