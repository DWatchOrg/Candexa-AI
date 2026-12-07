FROM node:22-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json* ./
COPY app/package.json app/
COPY api/package.json api/
COPY packages/api-client/package.json packages/api-client/
RUN npm ci --no-audit --no-fund
COPY api api
RUN npm run build -w @candexa/api
FROM node:22-alpine
WORKDIR /srv
ENV NODE_ENV=production PORT=4000
COPY --from=build /repo/package.json /repo/package-lock.json* ./
COPY --from=build /repo/api/package.json api/
RUN npm ci --omit=dev -w @candexa/api --no-audit --no-fund
COPY --from=build /repo/api/dist api/dist
EXPOSE 4000
CMD ["node", "api/dist/main.js"]
