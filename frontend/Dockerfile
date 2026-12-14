# ---- CampusFind frontend image (React build served by nginx) ----
# Multi-stage build: stage 1 compiles the app, stage 2 keeps only the static files.

# Stage 1: build the React app with Vite
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Version shown in the app's status bar (docker build --build-arg APP_VERSION=2.0 ...)
ARG APP_VERSION=1.0
ENV VITE_APP_VERSION=$APP_VERSION
RUN npm run build

# Stage 2: serve the built files with nginx
FROM nginx:1.28-alpine
# Where nginx forwards /api requests. Overridden by Compose / Kubernetes / Helm.
ENV BACKEND_HOST=backend \
    BACKEND_PORT=5000
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
# nginx's default entrypoint renders the template, then starts the server.
