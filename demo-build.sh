#!/bin/sh
set -eu
cd "$(dirname "$0")"
node_modules/.bin/vite build --config demo.config.js
cp public/akpsilogo.png dist-demo/
cp dist-demo/demo.html dist-demo/index.html
