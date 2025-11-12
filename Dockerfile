# syntax=docker/dockerfile:1

# Stage 1: Cài đặt dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# Stage 2: Runner (Đây là stage mà docker-compose đang tìm kiếm)
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=development

# Copy node_modules từ stage trước
COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]