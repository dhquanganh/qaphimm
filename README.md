# QA Film MVC

Ứng dụng mẫu Node.js theo kiến trúc MVC dùng Express và EJS, phục vụ giao diện xem phim/TV.

## Mô tả

- **Express** làm web framework.
- **EJS** để render view với template động.
- **express-ejs-layouts** để quản lý layout chung.
- Không có database; dữ liệu tĩnh hoặc mở rộng bởi bạn.

## Cấu trúc dự án

```
/controllers   — logic điều khiển
/models        — mô hình dữ liệu (hiện trống)
/routes        — định nghĩa đường dẫn
/views         — các template EJS, bao gồm `layout/` và `partials/`
/public        — tài nguyên tĩnh (CSS, JS, ảnh... )
app.js         — điểm vào ứng dụng
package.json   — metadata và script
```

## Các tuyến (routes)

- `GET /` → trang chủ (`views/index.ejs`)
- `GET /movie/:i` → chi tiết phim (`views/movieDetail.ejs`)
- `GET /search?q=` → tìm theo tên phim và tên diễn viên (`views/searchMovie.ejs`)
- `GET /api/search/actor?q=&page=` → JSON phim theo diễn viên
- `GET /danh-muc` → tất cả danh mục (`views/categories.ejs`)
- `GET /danh-sach/:slug` → theo loại phim: phim mới, phim lẻ, phim bộ, hoạt hình, TV shows, chiếu rạp, vietsub, thuyết minh, lồng tiếng, subteam
- `GET /the-loai/:slug` → theo thể loại
- `GET /quoc-gia/:slug` → theo quốc gia
- `GET /nam/:year` → theo năm phát hành

Bốn trang danh mục dùng chung `views/category.ejs` và `public/js/category.js`, có bộ lọc và phân trang (`?category=&country=&year=&lang=&sort=&page=`).
Các đường dẫn cũ `/movie-list`, `/tv-series`, `/list-anime-series` tự chuyển sang trang mới.

Thể loại, quốc gia và năm lấy từ API KKPhim (`services/kkphim.js`, cache 6 giờ); khi API lỗi thì dùng danh sách dự phòng trong `config/taxonomy.js`.

## Tìm theo diễn viên

API KKPhim không tìm được theo diễn viên, nên `services/actors.js` tra trong `data/actor-index.json`.

- `npm run index:actors` lấy thêm các phim mới cập nhật vào chỉ mục (thêm `-- --full` để quét lại toàn bộ).
- `.github/workflows/actor-index.yml` tự chạy lệnh trên mỗi tuần và commit kết quả.
- `config/actorAliases.js` ghép các tên gọi khác nhau của cùng một người, ví dụ Thành Long và Jackie Chan.

## Cài đặt và chạy

1. Cài đặt Node.js (phiên bản 18+).
2. Từ thư mục gốc chạy:
   ```bash
   npm install
   ```
3. Chạy ở chế độ phát triển:
   ```bash
   npm run dev   # dùng nodemon tự restart
   ```
   hoặc chạy bình thường:
   ```bash
   npm start
   ```
4. Mở trình duyệt tới `http://localhost:3000`.

## Demo

Bạn có thể truy cập bản demo trực tuyến tại: https://qaphimm.vercel.app/

## Phát triển thêm

- Thêm model, controller, route theo cấu trúc MVC.
- Dữ liệu có thể lấy từ API hoặc cơ sở dữ liệu.
- Sửa đổi layout tại `views/layout/main.ejs` và phần partial trong `views/layout/partials/`.

## Ghi chú

- File `app.js` đã xử lý lỗi 404 và lỗi nội bộ.
- Thư viện phục vụ tĩnh nằm trong `public/`.
- Người dùng có thể mở rộng với chức năng đăng nhập, quản lý phim,...

## License

MIT
