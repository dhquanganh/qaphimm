// Danh mục của KKPhim. `lists` là các danh sách cố định của API;
// `genres`, `countries` và `getYears` chỉ là bản dự phòng khi không gọi được API.
const toItems = (rows) => rows.map(([slug, name]) => ({ slug, name }));

const lists = toItems([
    ['phim-moi', 'Phim Mới'],
    ['phim-le', 'Phim Lẻ'],
    ['phim-bo', 'Phim Bộ'],
    ['hoat-hinh', 'Hoạt Hình'],
    ['tv-shows', 'TV Shows'],
    ['phim-chieu-rap', 'Phim Chiếu Rạp'],
    ['phim-vietsub', 'Phim Vietsub'],
    ['phim-thuyet-minh', 'Phim Thuyết Minh'],
    ['phim-long-tieng', 'Phim Lồng Tiếng'],
    ['subteam', 'Phim Subteam'],
]);

const genres = toItems([
    ['bi-an', 'Bí Ẩn'], ['chien-tranh', 'Chiến Tranh'], ['chinh-kich', 'Chính Kịch'], ['co-trang', 'Cổ Trang'],
    ['gia-dinh', 'Gia Đình'], ['hai-huoc', 'Hài Hước'], ['hanh-dong', 'Hành Động'], ['hinh-su', 'Hình Sự'],
    ['hoc-duong', 'Học Đường'], ['khoa-hoc', 'Khoa Học'], ['kinh-di', 'Kinh Dị'], ['kinh-dien', 'Kinh Điển'],
    ['lich-su', 'Lịch Sử'], ['mien-tay', 'Miền Tây'], ['phim-18', 'Phim 18+'], ['phim-ngan', 'Phim Ngắn'],
    ['phieu-luu', 'Phiêu Lưu'], ['than-thoai', 'Thần Thoại'], ['the-thao', 'Thể Thao'], ['tre-em', 'Trẻ Em'],
    ['tai-lieu', 'Tài Liệu'], ['tam-ly', 'Tâm Lý'], ['tinh-cam', 'Tình Cảm'], ['vien-tuong', 'Viễn Tưởng'],
    ['vo-thuat', 'Võ Thuật'], ['am-nhac', 'Âm Nhạc'],
]);

const countries = toItems([
    ['anh', 'Anh'], ['ba-lan', 'Ba Lan'], ['brazil', 'Brazil'], ['bo-dao-nha', 'Bồ Đào Nha'],
    ['canada', 'Canada'], ['chau-phi', 'Châu Phi'], ['ha-lan', 'Hà Lan'], ['han-quoc', 'Hàn Quốc'],
    ['hong-kong', 'Hồng Kông'], ['indonesia', 'Indonesia'], ['malaysia', 'Malaysia'], ['mexico', 'Mexico'],
    ['na-uy', 'Na Uy'], ['nam-phi', 'Nam Phi'], ['nga', 'Nga'], ['nhat-ban', 'Nhật Bản'],
    ['philippines', 'Philippines'], ['phap', 'Pháp'], ['quoc-gia-khac', 'Quốc Gia Khác'], ['thai-lan', 'Thái Lan'],
    ['tho-nhi-ky', 'Thổ Nhĩ Kỳ'], ['thuy-si', 'Thụy Sĩ'], ['thuy-dien', 'Thụy Điển'], ['trung-quoc', 'Trung Quốc'],
    ['tay-ban-nha', 'Tây Ban Nha'], ['uae', 'UAE'], ['ukraina', 'Ukraina'], ['viet-nam', 'Việt Nam'],
    ['au-my', 'Âu Mỹ'], ['uc', 'Úc'], ['y', 'Ý'], ['dan-mach', 'Đan Mạch'],
    ['dai-loan', 'Đài Loan'], ['duc', 'Đức'], ['a-rap-xe-ut', 'Ả Rập Xê Út'], ['an-do', 'Ấn Độ'],
]);

const languages = toItems([
    ['vietsub', 'Vietsub'],
    ['thuyet-minh', 'Thuyết minh'],
    ['long-tieng', 'Lồng tiếng'],
]);

const FIRST_YEAR = 1911;
const getYears = () => {
    const years = [];
    for (let y = new Date().getFullYear(); y >= FIRST_YEAR; y--) years.push(y);
    return years;
};

module.exports = { lists, genres, countries, languages, getYears };
