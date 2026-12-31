# Kết nối MySQL và lấy dữ liệu cho app
# Thông tin đăng nhập đọc từ file .env (không đẩy lên GitHub)

import os
import pandas as pd
import pymysql
from dotenv import load_dotenv

load_dotenv()

CSV_DU_PHONG = os.path.join(os.path.dirname(__file__), "..", "data", "jobsgo", "jobsgo_jobs.csv")


def ket_noi():
    """Mở kết nối tới MySQL theo thông tin trong .env"""
    return pymysql.connect(
        host=os.getenv("DB_HOST", "localhost"),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
        database=os.getenv("DB_NAME", "luong_ngoai_ngu"),
        charset="utf8mb4",
    )


def lay_tin_tuyen_dung(so_dong=500):
    """Lấy bảng jobs từ MySQL.
    Nếu chưa cài MySQL hoặc chưa nạp dữ liệu thì đọc tạm file CSV.
    Trả về (bảng dữ liệu, nguồn dữ liệu)."""
    try:
        conn = ket_noi()
        df = pd.read_sql(f"SELECT * FROM jobs LIMIT {int(so_dong)}", conn)
        conn.close()
        return df, "MySQL"
    except Exception as loi:
        print("Không kết nối được MySQL:", loi)

    if os.path.exists(CSV_DU_PHONG):
        df = pd.read_csv(CSV_DU_PHONG).head(so_dong)
        return df, "file CSV"

    return pd.DataFrame(), "chưa có dữ liệu"
