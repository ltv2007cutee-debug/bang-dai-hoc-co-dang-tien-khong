# Việc yêu cầu tiếng Anh, tiếng Trung được trả cao hơn bao nhiêu?

Đồ án môn Học máy trong phân tích kinh doanh (BIM4014) - UEL

Dữ liệu: tin tuyển dụng trên JobsGO (nhóm tự crawl), có đối chiếu thêm bộ VietJobs.

## Thư mục

- data: crawl và làm sạch dữ liệu
- db: MySQL
- ml: notebook các thuật toán
- app: app PyQt6
- AI_LOG.md: ghi lại những chỗ có dùng AI

## Phân công

| Người | Thuật toán | Phần khác |
| --- | --- | --- |
| Vy | Linear, K-means | repo |
| An | SVM | crawler, MySQL |
| Bách | KNN | app, tách lương |
| Như | Logistic | làm sạch cột ngoại ngữ, ngành, vùng; AI_LOG |

## Cài đặt

```
pip install pandas scikit-learn joblib pymysql python-dotenv pyqt6 matplotlib
```

Tạo file .env (không up lên git):

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=luong_ngoai_ngu
```

Đề cũ (bằng đại học, TopCV) đã bỏ từ 27/12, mục 001-004 trong AI_LOG là của đề cũ.
