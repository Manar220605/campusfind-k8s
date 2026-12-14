# ---- CampusFind backend image (Node.js + Express) ----
FROM node:22-alpine

ENV NODE_ENV=production

# Version label shown by GET /api/info (docker build --build-arg APP_VERSION=2.0 ...).
ARG APP_VERSION=1.0
ENV APP_VERSION=$APP_VERSION
WORKDIR /app

# 1) Install only production dependencies. Copying package files first lets
#    Docker cache this layer until the dependencies actually change.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# 2) Copy the application code.
COPY src ./src

# Run as the unprivileged "node" user that ships with the image, not as root.
USER node

EXPOSE 5000

# Database settings (DB_HOST, DB_USER, ...) are NOT stored in the image.
# They are passed in at run time by docker-compose.yml.
CMD ["node", "src/app.js"]
