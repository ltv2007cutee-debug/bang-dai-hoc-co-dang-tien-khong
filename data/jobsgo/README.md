# data/jobsgo/

Dữ liệu tin tuyển dụng crawl từ JobsGO (jobsgo.vn). Người giữ crawler: An.

## Đã crawl (cập nhật 31/12/2026)

| Mục | Số tin (trang danh sách) |
| --- | --- |
| Tiếng Trung | 723 |
| Tiếng Anh | 3.220 |
| Việc chung (không lọc ngoại ngữ) | 3.000 |
| **Tổng, sau khi bỏ trùng** | **6.080** |

- Khoảng 1.621 tin (27%) ghi lương "Thỏa thuận"
- Trang chi tiết (ngành, kinh nghiệm, học vấn, lương min/max, mô tả, yêu cầu) đang crawl tiếp, ưu tiên mục tiếng Trung, rồi tiếng Anh, rồi việc chung
- Mỗi request cách nhau ít nhất 4–5 giây, tự nghỉ 60 giây nếu bị chặn (429/403)

## Cột

- Trang danh sách: `id, url, src (trung/anh/chung), title, company, salary_text, location, exp_text, page, crawled_at`
- Trang chi tiết (lấy từ JSON-LD JobPosting): `title, date_posted, valid_through, employment_type, company, industry, exp_months, education, sal_min, sal_max, sal_value, sal_unit, currency, region, description, requirements, responsibilities`

File `jobsgo_jobs.csv` nằm trong thư mục Drive chung (data/), không đẩy lên Git.
