# Stage 1: Build Angular frontend & NestJS backend
FROM node:22-slim AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx nx build web --configuration=production
RUN npx nx build api --configuration=production

# Stage 2: Runtime (1-container serving API + static Angular UI)
FROM node:22-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist/apps/web ./dist/apps/web
COPY --from=builder /app/dist/apps/api ./dist/apps/api
COPY --from=builder /app/apps/api/.env* ./apps/api/

EXPOSE 3000
CMD ["node", "dist/apps/api/main.js"]
