# Tu Tiên Survivor Wiki

Wiki do Cộng Đồng D-TEAM đóng góp cho game [Tu Tiên Survivor](https://tutien-survivor.pages.dev/): hướng dẫn tân thủ, hỏi đáp, công cụ tính và các bảng tra (cảnh giới, bí cảnh, công pháp, vật phẩm, luyện đan, yêu thú…).

React 18 + TypeScript + Tailwind CSS 3 + Vite 5. Trang tĩnh hoàn toàn, không cần máy chủ.

## Chạy

```powershell
npm install
npm run dev      # xem thử, tự tải lại khi sửa
npm run build    # xuất ra thư mục dist/
npm run preview  # xem bản đã build
```

## Đưa lên mạng

Bản đang chạy: https://mukii936.github.io/tutien-wiki/ (GitHub Pages, phục vụ từ nhánh `gh-pages`). Để cập nhật, chạy `npm run deploy`: lệnh này build rồi đẩy `dist/` lên nhánh `gh-pages`. Mã nguồn thì đẩy lên nhánh `main` bằng `git push` như thường.

Muốn dùng nơi khác: `npm run build` rồi đưa thư mục `dist/` lên bất kỳ dịch vụ trang tĩnh nào (Cloudflare Pages, GitHub Pages, Netlify…). Wiki dùng đường dẫn dạng `#/trang` và `base: './'`, nên đặt ở thư mục con cũng chạy, không cần cấu hình chuyển hướng.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `data/raw.json` | Dữ liệu lấy từ game (xem bên dưới) |
| `scripts/build-data.mjs` | Lọc `raw.json` thành `src/data/game.json` gọn hơn |
| `src/lib/data.ts` | Kiểu dữ liệu và hàm tiện ích (tên vật phẩm, nơi rơi…) |
| `src/lib/nav.ts` | Cây điều hướng: thêm trang thì thêm ở đây và trong `src/App.tsx` |
| `src/lib/search.ts` | Tìm kiếm toàn wiki, không phân biệt dấu |
| `src/components/` | Khung trang, bảng tra sắp xếp được, các khối dùng chung |
| `src/pages/` | Từng trang nội dung |

Phần lớn con số trên trang được đọc từ `game.json`, nên khi game đổi số chỉ cần làm mới dữ liệu rồi build lại. Phần chữ hướng dẫn và hỏi đáp (trong `Guide.tsx`, `Faq.tsx`) là viết tay, cần tự rà lại khi game đổi luật.

## Làm mới dữ liệu khi game cập nhật

Game để toàn bộ cấu hình trong biến `window.G` của trang. Để lấy bản mới:

1. Mở game, đăng nhập, vào tới sảnh.
2. Mở DevTools (F12) → Console, dán toàn bộ nội dung `scripts/export-game-data.js` vào rồi Enter. Trình duyệt tải về file `raw.json`; chép nó đè lên `data/raw.json`. Script chỉ đọc cấu hình game, không sửa gì và không gửi dữ liệu đi đâu. Nếu game đổi tên một bảng dữ liệu, script báo mục nào không đọc được và không tải file khi thiếu mục bắt buộc.
3. Chạy `npm run build`. Script in ra số vật phẩm, công pháp, yêu thú để bạn đối chiếu.

## Ghi chú

Đây không phải trang chính thức. Tên và số liệu trong game thuộc về nhà phát triển game.
