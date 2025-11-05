# syntax=docker/dockerfile:1.8

# --- Image cơ sở với Node ---
FROM node:20-alpine AS base
WORKDIR /app

# --- Tầng dependencies (sử dụng package-lock để cài đặt có thể tái tạo) ---
FROM base AS deps
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci

# --- Image development (hot reload qua Vite) ---
FROM base AS dev
ENV NODE_ENV=development
COPY --from=deps /app/node_modules /app/node_modules
COPY package*.json ./
COPY . .
EXPOSE 5173
# Vite binding host cho container
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

