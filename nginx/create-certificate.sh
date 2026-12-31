#!/bin/sh
# Signs a certificate for localhost the first time. The image of nginx runs it before it starts.
set -e

CERTIFICATE=/etc/nginx/certs/localhost.crt
KEY=/etc/nginx/certs/localhost.key

if [ ! -s "$CERTIFICATE" ]; then
	openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=localhost" \
		-addext "subjectAltName=DNS:localhost" -keyout "$KEY" -out "$CERTIFICATE" 2> /dev/null
fi
