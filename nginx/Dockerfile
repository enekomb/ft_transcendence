FROM nginx:1.30-alpine
RUN apk add --no-cache openssl
COPY conf/nginx.conf /etc/nginx/nginx.conf
COPY --chmod=755 create-certificate.sh /docker-entrypoint.d/create-certificate.sh
EXPOSE 80 443
