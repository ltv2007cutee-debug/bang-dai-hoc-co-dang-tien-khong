# App PyQt6: 3 tab, đọc dữ liệu tin tuyển dụng từ MySQL
# Chạy:  python app/main.py
# Bản khung: chưa gắn model, các nút dự đoán sẽ báo "chưa có model"

import sys
from PyQt6.QtWidgets import (
    QApplication, QMainWindow, QTabWidget, QWidget, QVBoxLayout, QFormLayout,
    QHBoxLayout, QLabel, QComboBox, QSpinBox, QPushButton, QTableWidget,
    QTableWidgetItem, QMessageBox,
)

from db import lay_tin_tuyen_dung

NGOAI_NGU = ["Không", "Tiếng Anh", "Tiếng Trung", "Cả hai"]
VUNG = ["TP.HCM", "Bình Dương + Đồng Nai", "Miền Bắc", "Khác"]
NHOM_NGANH = ["Kinh doanh / Bán hàng", "Hành chính / Văn phòng", "Sản xuất / Kỹ thuật",
              "Xuất nhập khẩu / Logistics", "Khác"]


def tao_form_ho_so():
    """Form nhập hồ sơ dùng chung cho cả 3 tab"""
    form = QFormLayout()
    o_ngoai_ngu = QComboBox()
    o_ngoai_ngu.addItems(NGOAI_NGU)
    o_kinh_nghiem = QSpinBox()
    o_kinh_nghiem.setRange(0, 30)
    o_kinh_nghiem.setSuffix(" năm")
    o_vung = QComboBox()
    o_vung.addItems(VUNG)
    o_nganh = QComboBox()
    o_nganh.addItems(NHOM_NGANH)

    form.addRow("Ngoại ngữ:", o_ngoai_ngu)
    form.addRow("Kinh nghiệm:", o_kinh_nghiem)
    form.addRow("Khu vực:", o_vung)
    form.addRow("Nhóm ngành:", o_nganh)

    o_nhap = {"ngoai_ngu": o_ngoai_ngu, "kinh_nghiem": o_kinh_nghiem,
              "vung": o_vung, "nganh": o_nganh}
    return form, o_nhap


def doc_ho_so(o_nhap):
    """Đọc giá trị người dùng đã chọn trong form"""
    return {
        "ngoai_ngu": o_nhap["ngoai_ngu"].currentText(),
        "kinh_nghiem": o_nhap["kinh_nghiem"].value(),
        "vung": o_nhap["vung"].currentText(),
        "nganh": o_nhap["nganh"].currentText(),
    }


class TabLuong(QWidget):
    """Tab 1: ước lượng lương (Linear Regression - Bách)"""

    def __init__(self):
        super().__init__()
        layout = QVBoxLayout(self)
        layout.addWidget(QLabel("<b>Việc yêu cầu ngoại ngữ trả cao hơn bao nhiêu?</b>"))
        form, self.o_nhap = tao_form_ho_so()
        layout.addLayout(form)
        nut = QPushButton("Ước lượng lương")
        nut.clicked.connect(self.du_doan)
        layout.addWidget(nut)
        self.ket_qua = QLabel("Kết quả sẽ hiện ở đây")
        layout.addWidget(self.ket_qua)
        layout.addStretch()

    def du_doan(self):
        ho_so = doc_ho_so(self.o_nhap)
        # TODO (Bách): load ml/models/model_a.joblib rồi model.predict(...)
        self.ket_qua.setText(f"Chưa có model. Hồ sơ đã nhập: {ho_so}")


class TabTinGiong(QWidget):
    """Tab 2: tin tuyển dụng giống hồ sơ nhất (KNN - Vy)"""

    def __init__(self):
        super().__init__()
        layout = QVBoxLayout(self)
        layout.addWidget(QLabel("<b>Tin tuyển dụng thật nào giống hồ sơ của tôi nhất?</b>"))
        form, self.o_nhap = tao_form_ho_so()
        self.o_so_tin = QSpinBox()
        self.o_so_tin.setRange(1, 20)
        self.o_so_tin.setValue(5)
        form.addRow("Số tin muốn xem:", self.o_so_tin)
        layout.addLayout(form)
        nut = QPushButton("Tìm tin giống nhất")
        nut.clicked.connect(self.tim)
        layout.addWidget(nut)
        self.bang = QTableWidget()
        layout.addWidget(self.bang)

    def tim(self):
        ho_so = doc_ho_so(self.o_nhap)
        # TODO (Vy): load model KNN (NearestNeighbors) rồi kneighbors(...)
        QMessageBox.information(self, "Thông báo", f"Chưa có model KNN.\nHồ sơ: {ho_so}")


class TabXacSuat(QWidget):
    """Tab 3: xác suất đạt việc từ 15 triệu + nhóm việc (Logistic, K-means - Như)"""

    def __init__(self):
        super().__init__()
        layout = QVBoxLayout(self)
        layout.addWidget(QLabel("<b>Hồ sơ này có bao nhiêu % đạt việc từ 15 triệu?</b>"))
        form, self.o_nhap = tao_form_ho_so()
        layout.addLayout(form)
        nut = QPushButton("Tính xác suất")
        nut.clicked.connect(self.du_doan)
        layout.addWidget(nut)
        self.ket_qua = QLabel("Kết quả sẽ hiện ở đây")
        layout.addWidget(self.ket_qua)
        layout.addStretch()

    def du_doan(self):
        ho_so = doc_ho_so(self.o_nhap)
        # TODO (Như): load ml/models/model_b.joblib rồi predict_proba(...)
        self.ket_qua.setText(f"Chưa có model. Hồ sơ đã nhập: {ho_so}")


class TabDuLieu(QWidget):
    """Xem nhanh dữ liệu đọc từ MySQL để kiểm tra kết nối"""

    def __init__(self):
        super().__init__()
        layout = QVBoxLayout(self)
        hang_tren = QHBoxLayout()
        self.nhan = QLabel("Chưa tải dữ liệu")
        nut = QPushButton("Tải lại")
        nut.clicked.connect(self.tai_du_lieu)
        hang_tren.addWidget(self.nhan)
        hang_tren.addStretch()
        hang_tren.addWidget(nut)
        layout.addLayout(hang_tren)
        self.bang = QTableWidget()
        layout.addWidget(self.bang)
        self.tai_du_lieu()

    def tai_du_lieu(self):
        df, nguon = lay_tin_tuyen_dung(500)
        self.nhan.setText(f"Nguồn: {nguon} | {len(df)} tin")
        self.bang.setRowCount(len(df))
        self.bang.setColumnCount(len(df.columns))
        self.bang.setHorizontalHeaderLabels([str(c) for c in df.columns])
        for i in range(len(df)):
            for j in range(len(df.columns)):
                self.bang.setItem(i, j, QTableWidgetItem(str(df.iat[i, j])))


class CuaSoChinh(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Lương theo ngoại ngữ (Anh, Trung) - BIM4014")
        self.resize(900, 600)
        tabs = QTabWidget()
        tabs.addTab(TabLuong(), "1. Ước lượng lương")
        tabs.addTab(TabTinGiong(), "2. Tin giống hồ sơ")
        tabs.addTab(TabXacSuat(), "3. Xác suất từ 15 triệu")
        tabs.addTab(TabDuLieu(), "Dữ liệu")
        self.setCentralWidget(tabs)


if __name__ == "__main__":
    app = QApplication(sys.argv)
    cua_so = CuaSoChinh()
    cua_so.show()
    sys.exit(app.exec())
