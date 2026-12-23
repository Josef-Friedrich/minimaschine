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

lint:
    npm run lint

webversion:
    xdg-open ./orig/web/index.html


link: build
    npm link
