FROM node:24-bookworm-slim AS web
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/ ./
COPY --from=web /app/frontend/dist /app/frontend/dist
COPY database/schema.sql /app/database/schema.sql
ENV NODE_ENV=production SERVE_UI=true
USER node
EXPOSE 5000
CMD ["node","server.js"]
