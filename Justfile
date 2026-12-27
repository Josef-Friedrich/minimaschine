default: test format lint

install:
    pnpm install

format:
    pnpm run format

test:
    pnpm run test

test_unit:
    pnpm run test:unit

build:
    pnpm run build

doc:
    pnpm run doc
    xdg-open ./type-doc/index.html

docs:
    pnpm run doc
    uv run --locked zensical build --clean
    rm -rf site/type-doc
    mkdir -p site/type-doc
    cp -R type-doc/. site/type-doc/

vsce_package:
    pnpm run vsce_package

vsce_publish:
    pnpm run vsce_publish

pnpm_package:
    pnpm run pnpm_package

pnpm_publish:
    pnpm run pnpm_publish

lint:
    pnpm run lint

webversion:
    xdg-open ./orig/web/index.html

link: build
    pnpm link
