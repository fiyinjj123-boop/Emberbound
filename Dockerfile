FROM python:3.12-slim AS terrain-assets
WORKDIR /asset-build
RUN pip install --no-cache-dir numpy pillow
COPY tools/generate-textures.py ./generate-textures.py
ENV EMBERBOUND_TEXTURE_OUTPUT=/textures
RUN python generate-textures.py

FROM node:24-bookworm-slim AS game-build
WORKDIR /app
RUN npm install --global pnpm@11.25.0
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
COPY --from=terrain-assets /textures ./public/textures
RUN pnpm exec vite build

FROM node:24-bookworm-slim AS game-server
WORKDIR /app
ENV NODE_ENV=production
RUN npm install --global pnpm@11.25.0
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile
COPY server.mjs ./server.mjs
COPY server ./server
COPY --from=game-build /app/dist ./dist
EXPOSE 10000
CMD ["node", "server.mjs"]
