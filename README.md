# Roadmap FE(React + Ant Design + Vite)

## 1. Cấu hình môi trường (.env)

Khi clone project mới, có thể copy file mẫu và tự cấu hình về máy mình:

```bash
cp .env.example .env
```

Sau đó, điền các biến môi trường cần thiết:

```
VITE_API_URL=http://localhost:7000
PUBLISH_NET=your-docker-network-name  # Chỉ cần cho production deployment
```

## 2. Cài đặt và Khởi chạy:

### Chạy bằng npm (Local)

```bash
npm install
npm run dev
```

### Chạy bằng Docker

**Development mode** (với hot reload):
```bash
docker-compose --profile dev up
```

**Production mode** (build tối ưu với nginx, kết nối với reverse proxy):
```bash
docker-compose --profile prod up
```

Sau khi chạy:
- Development: mở http://localhost:5173
- Production: Truy cập qua reverse proxy (không map port trực tiếp, sử dụng Docker network từ `PUBLISH_NET`)

## 3. Công cụ Chất lượng Code (ESLint & Prettier)

Project đã được cấu hình sẵn để kiểm tra và định dạng code tự động.

**Công cụ sử dụng:**

- ESLint → kiểm tra lỗi và quy tắc code (React + TypeScript)
- Prettier → định dạng code (nháy đơn, dấu `;`, khoảng trắng, v.v.)

**Cài đặt trong VS Code:**

1. Mở tab Extensions (`Ctrl + Shift + X`)
2. Cài 2 extension:
    - Prettier – Code Formatter (`esbenp.prettier-vscode`)
    - ESLint (`dbaeumer.vscode-eslint`)
3. Reload VS Code sau khi cài

**Cách sử dụng:**

- Khi lưu file (`Ctrl + S`), VS Code sẽ tự động:
    - Format code bằng Prettier
    - Fix lỗi cơ bản bằng ESLint
- Có thể kiểm tra toàn bộ dự án:
  ```bash
  npm run lint
  ```

## **Lưu ý quan trọng:**

- Không commit file .env
- Khi muốn thay đổi code, cần tạo nhánh mới từ nhánh dev.

## CICD

Runner CICD sẽ:
* Dùng `npm run build` để kiểm tra bản build.
* Dùng `docker-compose --profile prod up -d --build` để dựng production.