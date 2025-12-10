# --- GIAI ĐOẠN 1: BUILDER ---
    FROM node:20-alpine AS builder

    # 1. Cài libc6-compat (Giữ nguyên - Rất tốt)
    RUN apk add --no-cache libc6-compat
    
    WORKDIR /app
    
    # 2. Tận dụng User "node" có sẵn của image (Best Practice về Security)
    # Phải tạo thư mục và gán quyền trước khi switch user
    RUN chown -R node:node /app
    USER node
    
    # 3. Copy file lock để đảm bảo tính nhất quán
    COPY --chown=node:node package*.json ./
    
    # 4. Dùng "npm ci" thay vì "install" (Nhanh hơn và chính xác tuyệt đối theo lock file)
    RUN npm ci
    
    # --- GIAI ĐOẠN 2: RUNNER ---
    FROM node:20-alpine AS runner
    
    WORKDIR /app
    
    # 5. Thiết lập quyền User
    RUN chown -R node:node /app
    USER node
    
    # Copy từ builder sang (chú ý cờ --chown)
    COPY --chown=node:node --from=builder /app/node_modules ./node_modules
    COPY --chown=node:node package*.json ./
    COPY --chown=node:node . .
    
    ENV NODE_ENV=development
    EXPOSE 5173
    
    # 6. Thêm Healthcheck ngay trong Dockerfile (hoặc trong compose)
    # Để đơn giản cho dev, ta thường làm trong compose, nhưng lệnh chạy vẫn giữ nguyên
    CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]