#!/bin/sh
set -e

echo "Waiting for MySQL database at $DB_HOST:$DB_PORT..."
while ! python -c "import MySQLdb; MySQLdb.connect(host='$DB_HOST', user='$DB_USER', passwd='$DB_PASSWORD', db='$DB_NAME', port=int('$DB_PORT'))" 2>/dev/null; do
    echo "MySQL unavailable, sleeping 2s..."
    sleep 2
done

echo "MySQL is up. Running migrations..."
python manage.py makemigrations employees --noinput
python manage.py migrate --noinput

echo "Starting Gunicorn server..."
exec gunicorn ems_backend.wsgi:application --bind 0.0.0.0:8000 --workers 3
