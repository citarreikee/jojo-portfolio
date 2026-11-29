#!/bin/zsh
cd -- "${0:A:h}" || exit 1
if curl --silent --fail http://127.0.0.1:5191/photos >/dev/null; then
  print 'Gallery editor is already running: http://127.0.0.1:5191'
else
  print 'Open http://127.0.0.1:5191 in your browser. Keep this terminal open while editing.'
  npm run gallery:edit
fi
