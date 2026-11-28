# CLAUDE.md

App xem thông tin phim / TV / diễn viên dùng TMDB API v3. Angular 13.3, TypeScript 4.6, RxJS 7.5, SCSS, ngx-toastr.
Demo: https://tmdb-film-angular.vercel.app/

## Lệnh

```bash
npm ci          # cài dependency
npm start       # ng serve --open, cổng 4200
npm run build   # build production (mặc định)
npm test        # Karma + Jasmine (CI: npx ng test --watch=false --browsers=ChromeHeadless)
```

Angular 13 không hỗ trợ chính thức các bản Node mới. Nếu build lỗi `ERR_OSSL_EVP_UNSUPPORTED`, dùng Node 16 hoặc đặt `NODE_OPTIONS=--openssl-legacy-provider`.

## Cấu trúc `src/app`

- `core/`: interceptor (Bearer token, timeout 30s, toast lỗi hệ thống), `services/` (`MediaService`, `SessionService`, `ReviewDraftService`, toast), model, util. `utils/constants/mock-data.ts` chứa cấu hình UI (section, menu type, social, loại tìm kiếm).
- `features/media`: movie và tv dùng chung toàn bộ trang (home, search, detail, danh sách, cast, review, season). Loại media lấy từ `route.data.mediaType`.
- `features/people`, `review`, `profile`: module lazy load.
- `shared/`: component và pipe dùng chung, export qua `SharedModule`.

## Quy ước và lưu ý

- Không tách riêng code cho movie và tv. `MediaService` nhận `MediaType` ở tham số đầu (trừ `setInList`, `getAccountList`).
- TMDB khác nhau giữa hai loại: TV dùng `name` / `first_air_date`, keyword nằm ở `results`, không có budget / revenue.
- Trang mới tải dữ liệu bằng `async` pipe với `toLoadState()` (loading / error / data); lỗi hiển thị bằng `<app-state-message>`. Home, film card và detail header vẫn `subscribe` thủ công.
- Hằng `*_SECTIONS` trong `mock-data.ts` là cấu hình: dùng `cloneSections()` trước khi gán `data`.
- Ảnh: dùng `getFullImageUrl()` hoặc pipe `fullImageUrl`. TMDB giới hạn 500 trang (`capPages`).
- TMDB API không cho đăng review: bài viết chỉ lưu ở `localStorage.localReviews`.
- Chữ trên giao diện viết bằng tiếng Anh, comment trong code bằng tiếng Việt.
- Màu, bo góc, bóng đổ: dùng biến CSS trong `:root` ở `styles.scss` (`--accent`, `--surface`, `--radius`...), không gán mã màu mới.
- Có light / dark mode (`ThemeService`, `localStorage.theme`, mặc định dark). Icon / logo trắng trên nền trang phải có class `theme-icon` / `theme-logo`; vùng chữ nằm trên ảnh dùng class `on-dark`.
- Bộ lọc danh sách: logic đổi sang tham số `discover` nằm ở `filter-bar/build-filters.ts`.
- Hàng cuộn ngang dùng `<app-carousel>` (`embla-carousel`), mỗi con trực tiếp là một slide. Không dùng Swiper: bản hỗ trợ Angular 13 có lỗ hổng prototype pollution.
- `app-trailer-modal` tự chuyển ra `document.body` vì `position: fixed` bị lệch trong phần tử có transform.
- Text commit viết ngắn, dạng `update : ...`.

## Môi trường

`src/environments/environment.ts` (dev) và `environment.prod.ts` phải có cùng bộ key: `production`, `apiKey` (TMDB read access token), `accountId`, `baseUrlImg`, `baseUrlMovie`, `baseUrlTrailer`, `tempFemaleUserUrlImg`, `tempMaleUserUrlImg`.

Không có đăng nhập thật: `accountId` ghi cứng, profile cache ở `localStorage.userProfile`. "Logout" chỉ đặt cờ `localStorage.signedOut` để ẩn tài khoản và khoá favorite / watchlist. Token nằm trong bundle phía client, không đưa thêm secret nào vào `environment`.
