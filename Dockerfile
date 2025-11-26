# --- GIAI ĐOẠN 1: BUILDER (Cài đặt dependencies và tận dụng cache) ---
    FROM node:20-alpine AS builder

    WORKDIR /app
    RUN apk add --no-cache libc6-compat
    # Đặt các biến môi trường cần thiết cho quá trình build/cài đặt
    ENV ROLLUP_SKIP_NODEJS_NATIVE_BUILD=1
    ENV NODE_ENV=development
    
    # Copy package.json để tận dụng cache Docker Layer
    COPY package*.json ./
    RUN npm install
    
    # --- GIAI ĐOẠN 2: RUNNER (Khởi chạy Server Dev) ---
    FROM node:20-alpine AS runner
    
    WORKDIR /app
    ENV NODE_ENV=development
    
    # Copy thư mục node_modules đã cài từ Giai đoạn 1
    COPY --from=builder /app/node_modules ./node_modules
    COPY package*.json ./
    
    # Copy toàn bộ mã nguồn Frontend
    COPY . .
    EXPOSE 5173
    
    # Lệnh khởi chạy server dev
    CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]