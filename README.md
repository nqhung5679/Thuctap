# Roadmap FE(React + Ant Design + Vite)

## 1. Cấu hình môi trường (.env)

Khi clone project mới, có thể copy file mẫu và tự cấu hình về máy mình:

```bash
cp .env.example .env
```

Sau đó, điền cổng backend phù hợp vào `VITE_API_URL`, ví dụ:

```
VITE_API_URL=http://localhost:7000
```

## 2. Cài đặt và Khởi chạy:

```bash
npm install
npm run dev
```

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

