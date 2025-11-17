# Dockerfile — dev runtime container
FROM roadmap-frontend-builder:latest

WORKDIR /app
ENV NODE_ENV=development

# Copy toàn bộ source (trừ cái nào ignore bằng .dockerignore)
COPY . .

EXPOSE 5173

# Chạy Vite dev server, lắng nghe mọi IP để host truy cập được
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
