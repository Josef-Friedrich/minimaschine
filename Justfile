default: test format lint

install:
    npm install

format:
    npm run format

test:
    npm run test

test_unit:
    npm run test:unit

build:
    npm run build

doc:
    npm run doc
    xdg-open ./docs/index.html

vsce_package:
    npm run vsce_package

vsce_publish:
    npm run vsce_publish

npm_package:
    npm run npm_package

npm_publish:
    npm run npm_publish

lint:
    npm run lint

webversion:
    xdg-open ./orig/web/index.html

link: build
    npm link
