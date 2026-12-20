# syntax=docker/dockerfile:1

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/live-sessions/package.json packages/live-sessions/package.json
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_OUTPUT_STANDALONE=1
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN addgroup -S live && adduser -S live -G live
COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data
COPY --from=builder /app/db ./db
COPY --from=builder --chown=live:live /app/.next/standalone ./
COPY --from=builder --chown=live:live /app/.next/static ./.next/static
USER live
EXPOSE 3000
CMD ["node", "server.js"]
