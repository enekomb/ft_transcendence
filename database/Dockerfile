FROM alpine:3.25
RUN apk add --no-cache sqlite
COPY schema.sql create-database.sh /
ENTRYPOINT ["sh", "/create-database.sh"]
