# Roadmap FE Starter (React + Ant Design + Vite)

## Bắt đầu nhanh

Cài đặt và khởi chạy dự án:

```bash
npm install
npm run dev
```

## ENV

Sao chép và tạo file .env từ file mẫu:

```
cp .env.example .env
```

Sau đó, bạn có thể điều chỉnh giá trị API nếu cần (mặc định đang là cổng 7000):

```
VITE_API_URL=http://localhost:7000
```

## Cấu trúc thư mục

- `src/layouts`: App shell (Header, Sidebar, Content)
- `src/pages`: Route-level pages
- `src/components`: Reusable UI (with AntD wrappers)
- `src/api/http.ts`: Axios client
- `src/lib`: theme & router

## FE Setup Guide

### Lint & Format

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

- ❌ Không commit file .env (đã được ignore trong .gitignore)
- ✅ Khi clone project mới, chỉ cần chạy:

```bash
cp .env.example .env
```

Sau đó, điền cổng

```bash
npm install
npm run dev
```
