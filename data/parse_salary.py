"""Tách chuỗi lương của TopCV thành số (triệu VND / tháng).

Bản đầu do AI viết (xem AI_LOG.md, mục 003). An phải chạy trên dữ liệu thật,
kiểm tra tay 50 tin, rồi ghi lỗi tìm được vào AI_LOG.md.

Quy ước (phải giải thích được với thầy):
- "10 - 20 triệu"  -> min 10, max 20, mid 15
- "Từ 25 triệu"    -> min 25, max None, mid 25   (chỉ biết mức sàn)
- "Tới 20 triệu"   -> min None, max 20, mid 20   (chỉ biết mức trần)
- "Thoả thuận"     -> tất cả None (bỏ khỏi bài toán dự đoán lương)
- USD được đổi sang VND theo USD_TO_VND_MILLION ở đầu file (sau chuyển vào config.py)
"""

import re

# Tỷ giá dùng để đổi lương USD. Đặt ở một chỗ để dễ giải thích và dễ sửa.
# Phải ghi nguồn và ngày lấy tỷ giá vào báo cáo.
USD_TO_VND_MILLION = 0.0255  # 1 USD = 25.500 VND = 0,0255 triệu VND (cần cập nhật)

_NUMBER = r"(\d+(?:[.,]\d+)*)"


def _to_float(text):
    """'1,000' -> 1000.0 ; '12.5' -> 12.5 ; '1.000' -> 1000.0"""
    text = text.strip()
    # Dấu chấm hoặc phẩy theo sau đúng 3 chữ số được coi là phân cách hàng nghìn
    if re.fullmatch(r"\d{1,3}([.,]\d{3})+", text):
        return float(re.sub(r"[.,]", "", text))
    return float(text.replace(",", "."))


def parse_salary(raw):
    """Trả về dict {min, max, mid, currency}. Các giá trị tính bằng triệu VND."""
    empty = {"min": None, "max": None, "mid": None, "currency": None}
    if raw is None:
        return empty
    s = str(raw).strip().lower()
    if not s or "thoả thuận" in s or "thỏa thuận" in s or "thuong luong" in s:
        return empty

    is_usd = "usd" in s or "$" in s
    factor = USD_TO_VND_MILLION if is_usd else 1.0
    nums = [_to_float(n) * factor for n in re.findall(_NUMBER, s)]
    if not nums:
        return empty

    if len(nums) >= 2:
        lo, hi = min(nums[0], nums[1]), max(nums[0], nums[1])
    elif s.startswith("từ") or "trên" in s:
        lo, hi = nums[0], None
    elif s.startswith("tới") or s.startswith("đến") or "up to" in s or "dưới" in s:
        lo, hi = None, nums[0]
    else:
        lo = hi = nums[0]

    if lo is not None and hi is not None:
        mid = (lo + hi) / 2
    else:
        mid = lo if lo is not None else hi

    r = lambda v: None if v is None else round(v, 2)
    return {"min": r(lo), "max": r(hi), "mid": r(mid), "currency": "USD" if is_usd else "VND"}


# Các ca kiểm tra. Chạy: python data/parse_salary.py
_CASES = [
    ("10 - 20 triệu", 10, 20, 15),
    ("12 - 15 triệu", 12, 15, 13.5),
    ("Từ 25 triệu", 25, None, 25),
    ("Tới 20 triệu", None, 20, 20),
    ("Thoả thuận", None, None, None),
    ("Thỏa thuận", None, None, None),
    ("", None, None, None),
    ("500 - 1,000 USD", 12.75, 25.5, 19.12),
    ("Up to 2,000 USD", None, 51.0, 51.0),
]

if __name__ == "__main__":
    fails = 0
    for raw, lo, hi, mid in _CASES:
        got = parse_salary(raw)
        ok = (got["min"], got["max"], got["mid"]) == (lo, hi, mid)
        fails += not ok
        print(("OK  " if ok else "SAI ") + f"{raw!r:22} -> {got}")
    print(f"\n{len(_CASES) - fails}/{len(_CASES)} ca đúng")
