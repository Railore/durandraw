FROM --platform=${BUILDPLATFORM} oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS build

WORKDIR /opt/node_app

COPY . .

RUN --mount=type=cache,id=bun-cache,target=/root/.bun/install/cache \
    bun install --linker isolated --frozen-lockfile

RUN bun run build:app:docker

FROM nginx:stable-alpine-slim@sha256:2c605dbeab79a6b2a63340474fe58119d0ef95bdc4b1f41df0aa689659b3d13b

COPY --from=build /opt/node_app/excalidraw-app/build /usr/share/nginx/html

HEALTHCHECK CMD wget -q -O /dev/null http://localhost || exit 1
