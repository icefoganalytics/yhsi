#!/bin/sh

if [ "$NODE_ENV" = "production" ]; then
  ## node ./dist/initializers/index.js
  node ./dist/server.js
else
  npm run initializers
  npm run start
fi
