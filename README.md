## Docker

### Build image:

```bash
docker build -t roadmap-fe:latest .
```

### Chạy container với hot reload:

```bash
docker run -d \
  --name roadmap-fe \
  -p 5173:5173 \
  -v D:\Roadmap-Test\roadmap-fe:/app \
  -v roadmap-fe-node_modules:/app/node_modules \
  -e CHOKIDAR_USEPOLLING=true \
  -e WATCHPACK_POLLING=true \
  roadmap-fe:latest
```

**Lưu ý:** Thay `D:\Roadmap_Test\rm-fe` bằng đường dẫn thực tế của dự án trên máy bạn.

Sau đó mở `http://localhost:5173`.

### Các lệnh quản lý:

```bash
# Xem logs
docker logs -f roadmap-fe

# Dừng container
docker stop roadmap-fe

# Khởi động lại container
docker start roadmap-fe

# Xóa container
docker rm roadmap-fe
```

Biến môi trường: tạo file `.env` với các biến `VITE_*` và thêm vào lệnh `docker run` với `-e` nếu cần.
