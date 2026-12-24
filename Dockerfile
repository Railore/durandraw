FROM --platform=${BUILDPLATFORM} oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS bun

FROM --platform=${BUILDPLATFORM} node:24@sha256:8530f76a96d88820d288761f022e318970dda93d01536919fbc16076b7983e63 AS build

WORKDIR /opt/node_app

COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY . .

# Vite builds on BUILDPLATFORM and needs its Rollup optional dependency there.
RUN --mount=type=cache,id=bun-cache,target=/root/.bun/install/cache \
    bun install --linker isolated --frozen-lockfile

ARG NODE_ENV=production

RUN bun run build:app:docker

FROM nginx:stable-alpine-slim@sha256:2c605dbeab79a6b2a63340474fe58119d0ef95bdc4b1f41df0aa689659b3d13b

COPY --from=build /opt/node_app/excalidraw-app/build /usr/share/nginx/html

HEALTHCHECK CMD wget -q -O /dev/null http://localhost || exit 1
