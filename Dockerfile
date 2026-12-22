FROM node:22-alpine AS build
WORKDIR /app
ARG EXPO_PUBLIC_API_URL=/
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL \
    CI=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx expo export --platform web

FROM nginxinc/nginx-unprivileged:1.27-alpine AS final
ENV API_GATEWAY_URL=http://kong:8000
COPY docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
