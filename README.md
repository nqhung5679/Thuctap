## Docker

### Yêu cầu:
- Docker và Docker Compose đã được cài đặt
- Network `roadmap_network_dev` đã được tạo

### Chạy:

```bash
docker compose up -d          # Build và chạy
docker compose logs -f         # Xem logs
docker compose down            # Dừng
docker compose build --no-cache # Rebuild
```
Docker Compose sẽ tự động:
- Build image từ Dockerfile
- Mount volume để hot reload hoạt động
- Sử dụng watch mode để sync file changes
- Expose port 5173 (hoặc port được cấu hình trong `.env`)
Truy cập: `http://localhost:5173`

### Biến môi trường (`.env`):

```env
VITE_PORT=5173
VITE_API_BASE_URL=http://localhost:8386
VITE_API_URL=http://localhost:8386/api
NETWORK_NAME=roadmap_network_dev
```