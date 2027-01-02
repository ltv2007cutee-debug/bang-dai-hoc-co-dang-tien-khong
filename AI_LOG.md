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

## 004 · Thiếu toàn bộ cột học vấn sau khi crawl

| Trường | Nội dung |
| --- | --- |
| Ngày | 25/12/2026 |
| Người ghi | Vy |
| Công cụ AI | Claude |
| Việc nhờ AI | Viết hàm đọc thẻ tin (lấy tiêu đề, lương, địa điểm, kinh nghiệm, tag) |
| AI đưa ra gì | Hàm đọc tag bằng một bộ chọn (selector) đoán theo tên class |
| Lỗi phát hiện | Crawl xong 8.834 tin nhưng cột `tags` trống ở **100%** tin, tức là mất biến học vấn, biến chính của đề tài. Kiểm tra bằng cách đếm số tin có tag (0/8.834) |
| Nguyên nhân gốc | Lỗi giải thuật: AI đoán sai cấu trúc HTML. Tag hiện ra nằm trong `.item-tag`, còn tag bị ẩn sau "+6" (trong đó có học vấn) nằm trong thuộc tính `title` của `.remaining-items`, không nằm trong chữ hiển thị |
| Cách sửa và kiểm chứng | Mở một thẻ tin thật, xem HTML, sửa hàm đọc cả hai chỗ. Thử trên trang 1: 50/50 tin có tag. Crawl lại toàn bộ: 9.399 tin, 9.324 tin (99,2%) có học vấn. Bài học: luôn đếm % ô trống của từng cột ngay sau khi lấy dữ liệu |
| File / commit liên quan | data/crawl_topcv.js |


---

## 005 · Lọc "HSK" bắt nhầm tin khách sạn (đề mới)

| Trường | Nội dung |
| --- | --- |
| Ngày | 27/12/2026 |
| Người ghi | Vy |
| Công cụ AI | Claude |
| Việc nhờ AI | Viết code đếm tin yêu cầu tiếng Trung trong bộ VietJobs và tin có ghi cấp HSK |
| AI đưa ra gì | Lọc tin có chứa chuỗi "HSK" (không phân biệt hoa thường) |
| Lỗi phát hiện | Một số tin khách sạn bị tính là yêu cầu HSK vì trong tin có từ "housekeeping" (bộ phận buồng phòng), viết tắt HSK. Phát hiện khi đọc tay các tin được lọc ra |
| Nguyên nhân gốc | Lỗi dữ liệu + giải thuật: cùng một chữ viết tắt có hai nghĩa; AI lọc theo chuỗi ký tự, không xét ngữ cảnh |
| Cách sửa và kiểm chứng | Chỉ tính "HSK" khi đi kèm số cấp (HSK 3, HSK4...) hoặc trong tin có chữ tiếng Trung / từ "tiếng Trung". Như kiểm tay 200 dòng khi tạo cột ngoai_ngu, cap_cao (việc số 10 trong sheet) |
| File / commit liên quan | code tạo cột ngoai_ngu trong data/ (Như) |

## 006 · Yêu cầu ngoại ngữ "bắt buộc" bị gộp với "ưu tiên"

| Trường | Nội dung |
| --- | --- |
| Ngày | 27/12/2026 |
| Người ghi | Vy |
| Công cụ AI | Claude |
| Việc nhờ AI | (tiếp mục 005) xác định tin có yêu cầu tiếng Anh, tiếng Trung |
| AI đưa ra gì | Gán "có yêu cầu" cho mọi tin nhắc tới ngoại ngữ |
| Lỗi phát hiện | Tin ghi "ưu tiên biết tiếng Trung" bị tính giống tin "bắt buộc tiếng Trung", làm khoảng chênh lương bị pha loãng |
| Nguyên nhân gốc | Lỗi giải thuật: chỉ dò có hay không có từ khóa, bỏ qua mức độ yêu cầu |
| Cách sửa và kiểm chứng | Thêm cột bat_buoc / uu_tien, dò từ "ưu tiên", "là lợi thế", "biết thêm" gần từ khóa ngoại ngữ; kiểm tay trong 200 dòng của việc số 10 |
| File / commit liên quan | code tạo cột ngoai_ngu trong data/ (Như) |


## 008 · Cột lương bị lấy nhầm tiêu đề tin (crawl danh sách JobsGO)

| Trường | Nội dung |
| --- | --- |
| Ngày | 02/01/2027 |
| Người ghi | Vy |
| Công cụ AI | Claude |
| Việc nhờ AI | Viết script chạy trên Chrome để lấy trang danh sách JobsGO (6.080 tin), rồi xuất jobsgo_list.csv |
| AI đưa ra gì | Hàm đọc thẻ tin, lấy cột salary_text bằng cách tìm đoạn chữ có số + "triệu" |
| Lỗi phát hiện | Khoảng 1.220/6.080 dòng (20%) có salary_text là cả tiêu đề tin, ví dụ "Kỹ Sư Giải Pháp - Thu Nhập 12 - 20 Triệu". Phát hiện khi đếm các dạng lương trong file CSV |
| Nguyên nhân gốc | Lỗi giải thuật: tiêu đề tin có chứa chữ "triệu" nên khớp mẫu tìm lương trước cả ô lương thật |
| Cách sửa và kiểm chứng | Trong notebook KNN chỉ giữ các dòng đúng dạng "a - b triệu VNĐ", "Từ a triệu VNĐ", "Đến b triệu VNĐ"; bản sạch sẽ lấy lương từ sal_min/sal_max ở trang chi tiết (JSON-LD) |
| File / commit liên quan | ml/04_knn_tin_giong.ipynb, Drive/data/jobsgo_list.csv |

## 009 · Notebook KNN bản nháp

| Trường | Nội dung |
| --- | --- |
| Ngày | 02/01/2027 |
| Người ghi | Vy |
| Công cụ AI | Claude |
| Việc nhờ AI | Viết bản nháp notebook KNN tìm tin giống hồ sơ và chọn K |
| AI đưa ra gì | ml/04_knn_tin_giong.ipynb |
| Lỗi phát hiện | (Vy điền sau khi tự chạy lại và kiểm tra trên dữ liệu sạch) |
| Nguyên nhân gốc | |
| Cách sửa và kiểm chứng | |
| File / commit liên quan | ml/04_knn_tin_giong.ipynb |


## 010 · Notebook Linear và K-means bản nháp

| Trường | Nội dung |
| --- | --- |
| Ngày | 02/01/2027 |
| Người ghi | Vy |
| Công cụ AI | Claude |
| Việc nhờ AI | Viết bản nháp notebook Linear (2 mức hệ số) và K-means (chọn k bằng elbow, silhouette) |
| AI đưa ra gì | ml/01_linear_tho.ipynb, ml/03_kmeans_nhom_viec.ipynb |
| Lỗi phát hiện | (Vy điền sau khi tự chạy lại trên dữ liệu sạch) |
| Nguyên nhân gốc | |
| Cách sửa và kiểm chứng | |
| File / commit liên quan | ml/01_linear_tho.ipynb, ml/03_kmeans_nhom_viec.ipynb |
