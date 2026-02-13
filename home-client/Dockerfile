FROM 707393627504.dkr.ecr.ap-northeast-2.amazonaws.com/ecr-public/docker/library/node:24-alpine AS base

RUN corepack enable

FROM base AS deps
WORKDIR /build/nextjs
ENV CI=true
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /build/nextjs
ENV CI=true
COPY --from=deps /build/nextjs/node_modules ./node_modules
COPY . .
ARG API_BASE_URL=${API_BASE_URL}
ARG NEXT_SERVER_ACTIONS_ENCRYPTION_KEY
ENV NEXT_SERVER_ACTIONS_ENCRYPTION_KEY=${NEXT_SERVER_ACTIONS_ENCRYPTION_KEY}
ENV NEXT_PUBLIC_SERVER_URL=https://seyeclinic.com
RUN pnpm build

FROM base AS production

RUN apk add --no-cache curl

WORKDIR /app
COPY --from=builder /build/nextjs/messages ./messages
COPY --from=builder /build/nextjs/public ./public
COPY --from=builder /build/nextjs/.next/standalone ./
COPY --from=builder /build/nextjs/.next/static ./.next/static
# Datadog pprof 패키지 복사
RUN mkdir -p ./node_modules/@datadog
COPY --from=builder /build/nextjs/node_modules/@datadog/pprof ./node_modules/@datadog/pprof

EXPOSE 3000
CMD HOSTNAME="0.0.0.0" node server.js
