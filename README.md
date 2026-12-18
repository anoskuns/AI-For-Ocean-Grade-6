# AI Giải Cứu Đại Dương – Khối 6 

Ứng dụng web tương tác phục vụ giảng dạy chủ đề **Trí tuệ nhân tạo & Học máy** cho học sinh **Khối 6**, tối ưu cho trải nghiệm chạm trên **iPad** và hỗ trợ hoạt động cả online lẫn offline tại lớp học.

## 1. Cấu trúc chặng học tập

| Mã chặng | Tên hiển thị | Tham số URL (`?mode=`) | Nội dung chính |
| --- | --- | --- | --- |
| **Chặng 1** | Cá & Rác | `fishvtrash` | Học sinh gán nhãn dữ liệu để huấn luyện AI phân loại Cá và Rác. |
| **Chặng 2.1** | AI nhận nhầm | `creaturesvtrashdemo` | Quan sát hiện tượng AI nhận nhầm các sinh vật biển khác thành rác khi thiếu dữ liệu đa dạng. |
| **Chặng 2.2** | Sinh vật biển | `creaturesvtrash` | Bổ sung dữ liệu huấn luyện sinh vật biển để cải thiện độ chính xác của AI. |
| **Chặng 2.3** | Màu & Dáng | `short` | Thử nghiệm dạy AI phân loại cá theo tiêu chí Màu sắc hoặc Hình dáng (mô hình SVM) và quan sát các bộ phận AI chú ý. |
| **Mở rộng** | Mở rộng | `long` | Khám phá tác động của góc nhìn chủ quan trong dữ liệu huấn luyện lên quyết định của AI. |

## 2. Yêu cầu môi trường & Cài đặt

- **Node.js**: khuyến nghị đúng phiên bản trong `.nvmrc` (hoặc Node 18/20+).
- Cài đặt thư viện:

```bash
npm install
```

## 3. Chạy phát triển, Build & Triển khai

### Chạy môi trường phát triển (Dev Server)
```bash
npm run dev
```
Mở trình duyệt tại `http://localhost:8080`.

### Build bản production (Web tĩnh)
```bash
npm run build
```
Toàn bộ gói web tĩnh sẽ được xuất vào thư mục `dist/` gồm:
- `dist/index.html`
- `dist/oceans.js`
- `dist/assets/models/` (mô hình MobileNet cục bộ, không cần tải từ Internet)
- `dist/assets/sounds/` (âm thanh tương tác)

**Triển khai online:** Tải toàn bộ nội dung thư mục `dist/` lên hosting tĩnh (Netlify, Vercel, GitHub Pages, máy chủ web hoặc hệ thống LMS của KDC). Ứng dụng sử dụng đường dẫn tương đối (`./`) nên chạy được cả ở thư mục gốc lẫn thư mục con.

### Chạy dự phòng Offline (khi phòng học mất mạng)
Sau khi đã build thư mục `dist/`, chạy:
```bash
npm run serve
```
Ứng dụng chạy tại `http://127.0.0.1:8080` (có thể đổi cổng bằng biến môi trường `PORT`).

### Kiểm tra chất lượng mã nguồn (Lint)
```bash
npm run lint
```

## 4. Cấu trúc thư mục chính

```text
├── public/          # Trang HTML khung và tài nguyên ảnh/âm thanh gốc
├── src/oceans/      # Mã nguồn giao diện, luồng học và mô hình AI
├── src/utils/       # Thuật toán KNN, SVM, xử lý hình ảnh và Markdown
├── i18n/            # Nội dung Việt hóa giao diện và lời thoại hướng dẫn
├── dist/            # Gói build tĩnh sẵn sàng triển khai (sinh ra khi build)
├── serve-offline.js # Máy chủ HTTP nhẹ chạy bản build khi offline
└── LICENSE          # Giấy phép nguồn mở Apache-2.0
```

## 5. Bản quyền & Ghi nhận nguồn gốc

Sản phẩm này được Việt hóa, tùy biến luồng giảng dạy Khối 6 và tối ưu giao diện iPad, phát triển dựa trên mã nguồn mở **AI for Oceans (`ml-activities`)** của **Code.org** phát hành theo giấy phép **Apache License 2.0**. Xem chi tiết điều khoản tại tệp [LICENSE](./LICENSE).
