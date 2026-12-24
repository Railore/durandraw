FROM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS bun

FROM node:24-bookworm

COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
