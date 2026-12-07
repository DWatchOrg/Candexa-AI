FROM node:22-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json* ./
COPY app/package.json app/
COPY api/package.json api/
COPY packages/api-client/package.json packages/api-client/
RUN npm ci --no-audit --no-fund
COPY app app
COPY packages packages
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
RUN npm run build -w @candexa/web
FROM node:22-alpine
WORKDIR /srv
ENV NODE_ENV=production PORT=3000
COPY --from=build /repo/app/.next/standalone ./
COPY --from=build /repo/app/.next/static ./app/.next/static
COPY --from=build /repo/app/public ./app/public
EXPOSE 3000
CMD ["node", "app/server.js"]
