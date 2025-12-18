# --- GIAI ĐOẠN 1: BUILDER ---
    FROM node:20-alpine AS builder

    RUN apk add --no-cache libc6-compat
    
    WORKDIR /app
    
    # Thiết lập quyền User
    RUN chown -R node:node /app
    USER node
    
    # Copy package và lock file
    COPY --chown=node:node package*.json ./
    
    # Cài đặt dependency (Clean install)
    RUN npm ci
    
    # --- GIAI ĐOẠN 2: RUNNER ---
    FROM node:20-alpine AS runner
    
    WORKDIR /app
    
    # Thiết lập quyền User
    RUN chown -R node:node /app
    USER node
    
    # Copy từ giai đoạn builder
    COPY --chown=node:node --from=builder /app/node_modules ./node_modules
    COPY --chown=node:node package*.json ./
    COPY --chown=node:node . .
    
    ENV NODE_ENV=development
    EXPOSE 5173
    
    CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]