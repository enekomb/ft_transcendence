#!/bin/sh
# Creates the database and the key that signs the sessions the first time, and ends.
set -e

DATABASE=/data/sqlite.db
SESSION_KEY=/data/session.key

if [ ! -f "$DATABASE" ]; then
	sqlite3 "$DATABASE" < /schema.sql
	echo "Database created."
fi

if [ ! -s "$SESSION_KEY" ]; then
	head -c 32 /dev/urandom | od -An -v -tx1 | tr -d ' \n' > "$SESSION_KEY"
fi

# The API does not run as root, but as the user "node" (1000).
chown -R 1000:1000 /data
chmod 770 /data
chmod 600 "$SESSION_KEY"
