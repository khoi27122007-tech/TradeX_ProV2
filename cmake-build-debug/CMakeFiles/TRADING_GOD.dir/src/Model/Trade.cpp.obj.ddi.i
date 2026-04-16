# 0 "C:/Users/admin/CLionProjects/TRADING_GOD/src/Model/Trade.cpp"
# 0 "<built-in>"
# 0 "<command-line>"
# 1 "C:/Users/admin/CLionProjects/TRADING_GOD/src/Model/Trade.cpp"




# 1 "C:/Users/admin/CLionProjects/TRADING_GOD/src/Model/Trade.h" 1







class Trade {
public:
    virtual ~Trade() {}

    virtual int kiemTraKhop(double giaThiTruong) = 0;
    virtual bool laLenhMua() = 0;

    virtual double tinhPnL(double giaThiTruong) const = 0;
    virtual double getTienCuoc() const = 0;
};

class LenhGioiHan : public Trade {
private:
    double giaCho;
    double soTienCuoc;
    bool maLenhMua;
public:
    LenhGioiHan(double g,double stc, bool mua);

    int kiemTraKhop(double giaThiTruong) override;
    bool laLenhMua() override {
        return this->maLenhMua;
    }
    double tinhPnL(double giaThiTruong) const override;
    double getTienCuoc() const override { return this->soTienCuoc; }
};
# 6 "C:/Users/admin/CLionProjects/TRADING_GOD/src/Model/Trade.cpp" 2

LenhGioiHan::LenhGioiHan(double g,double stc, bool mua) {
    this->giaCho = g;
    this->soTienCuoc= stc;
    this->maLenhMua = mua;
}
double LenhGioiHan::tinhPnL(double giaThiTruong) const {
    double phanTram = (giaThiTruong - this->giaCho) / this->giaCho;

    if (this->maLenhMua) {
        return this->soTienCuoc * phanTram * 10;
    }
    return this->soTienCuoc * (-phanTram) * 10;
}

int LenhGioiHan::kiemTraKhop(double giaThiTruong) {

    if (this->maLenhMua == true && giaThiTruong <= this->giaCho) {
        return 1;
    }

    if (this->maLenhMua == false && giaThiTruong >= this->giaCho) {
        return -1;
    }

    return 0;
}
