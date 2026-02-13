FROM public.ecr.aws/docker/library/node:22.13.0-alpine3.20@sha256:db8dcb90326a0116375414e9a7c068a6b87a4422b7da37b5c6cd026f7c7835d3 AS base

FROM base AS builder

WORKDIR /build
COPY package.json yarn.lock ./nestjs-deps/
COPY . ./nestjs-build

WORKDIR /build/nestjs-deps
RUN yarn install --production --frozen-lockfile

WORKDIR /build/nestjs-build
RUN yarn install --frozen-lockfile
RUN yarn build

FROM base AS production

RUN apk update && apk add --no-cache curl

WORKDIR /app
COPY --from=builder /build/nestjs-deps/node_modules ./node_modules
COPY --from=builder /build/nestjs-build/dist ./dist
EXPOSE 3000
CMD ["node", "dist/main"]
