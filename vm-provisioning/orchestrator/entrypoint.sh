#!/bin/sh

# Substitute env vars in the Nginx config template and move to the actual config location
envsubst '$DOMAIN' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

# Start Nginx and the Go application
nginx -g "daemon off;" &
/usr/local/bin/orchestrator