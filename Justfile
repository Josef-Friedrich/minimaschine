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

[private]
doc_typedoc_build:
    pnpm run doc

doc_typedoc: doc_typedoc_build
    xdg-open ./type-doc/index.html

[private]
doc_zensical_build: doc_typedoc_build
    uv run --locked zensical build --clean --strict
    rm -rf site/type-doc
    mkdir -p site/type-doc
    cp -R type-doc/. site/type-doc/

doc_zensical_serve:
    # --strict is currently unsupported
    uv run --locked zensical serve --strict

doc: doc_zensical_serve

alias docs := doc

vsce_package:
    pnpm run vsce_package

vsce_publish:
    pnpm run vsce_publish

pnpm_package:
    pnpm --dir packages/core pack

pnpm_publish:
    pnpm --dir packages/core publish --access public

lint:
    pnpm run lint

webversion:
    xdg-open ./orig/web/index.html

link: build
    pnpm --dir packages/vsce link
