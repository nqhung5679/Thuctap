# Dockerfile — dev runtime container
FROM roadmap-frontend-builder:latest

WORKDIR /app
ENV NODE_ENV=development
ENV ROLLUP_SKIP_NODEJS_NATIVE_BUILD=1
# Copy toàn bộ source code vào container
COPY . .

EXPOSE 5173

# Dev server với watch
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]
