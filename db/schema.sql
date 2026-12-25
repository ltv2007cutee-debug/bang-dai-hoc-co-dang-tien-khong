-- CSDL cho đồ án "Bằng đại học có đáng tiền không?"
-- Chạy trong MySQL Workbench. Bách phụ trách, cả nhóm phải giải thích được.

CREATE DATABASE IF NOT EXISTS dang_bang CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dang_bang;

-- Mỗi dòng là một tin tuyển dụng
CREATE TABLE jobs (
    job_id        INT AUTO_INCREMENT PRIMARY KEY,
    source        VARCHAR(20)   NOT NULL DEFAULT 'topcv',   -- nguồn: topcv, vieclamtot...
    url           VARCHAR(500)  NOT NULL UNIQUE,            -- chống trùng tin
    title         VARCHAR(300)  NOT NULL,
    company       VARCHAR(300),
    industry      VARCHAR(100),                             -- ngành, vd Marketing
    location      VARCHAR(100),
    salary_raw    VARCHAR(100),                             -- chữ gốc, vd "10 - 20 triệu"
    salary_min    DECIMAL(6,2),                             -- triệu VND/tháng, NULL nếu "Thoả thuận"
    salary_max    DECIMAL(6,2),
    salary_mid    DECIMAL(6,2),                             -- biến cần dự đoán (y)
    exp_raw       VARCHAR(50),
    exp_years     DECIMAL(4,1),                             -- "Dưới 1 năm" -> 0.5
    education     ENUM('Không yêu cầu','THPT','Trung cấp','Cao đẳng','Đại học trở lên'),
    job_level     VARCHAR(50),                              -- Nhân viên, Trưởng nhóm...
    posted_text   VARCHAR(50),
    crawled_at    DATETIME      NOT NULL
);

-- Danh mục kỹ năng (từ điển 30-50 kỹ năng)
CREATE TABLE skills (
    skill_id   INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL UNIQUE,                -- vd "Facebook Ads"
    category   VARCHAR(50)                                  -- vd "Marketing", "Tin học", "Ngoại ngữ"
);

-- Một tin có nhiều kỹ năng, một kỹ năng thuộc nhiều tin: bảng nối nhiều-nhiều
CREATE TABLE job_skills (
    job_id    INT NOT NULL,
    skill_id  INT NOT NULL,
    PRIMARY KEY (job_id, skill_id),
    FOREIGN KEY (job_id)   REFERENCES jobs(job_id)     ON DELETE CASCADE,
    FOREIGN KEY (skill_id) REFERENCES skills(skill_id) ON DELETE CASCADE
);

-- Học phí theo ngành, để tính năm hoàn vốn
CREATE TABLE tuition (
    tuition_id        INT AUTO_INCREMENT PRIMARY KEY,
    industry          VARCHAR(100) NOT NULL,
    path              ENUM('Đại học','Cao đẳng','Học nghề') NOT NULL,
    years             DECIMAL(3,1) NOT NULL,                -- số năm học
    fee_per_year      DECIMAL(8,2) NOT NULL,                -- triệu VND/năm
    source_url        VARCHAR(500) NOT NULL,                -- bắt buộc ghi nguồn
    collected_at      DATE NOT NULL
);

-- Chỉ mục cho các truy vấn hay dùng trong app
CREATE INDEX idx_jobs_industry  ON jobs(industry);
CREATE INDEX idx_jobs_education ON jobs(education);
