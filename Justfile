default: test format lint

install:
    pnpm install

# Format the workspace.
format:
    pnpm format

# Build and test all workspace packages.
test:
    pnpm test

test_unit:
    pnpm run test:unit

# Build all workspace packages.
build:
    pnpm build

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
    pnpm --dir packages/core-ng pack

pnpm_publish:
    pnpm --dir packages/core-ng publish --access public

# Lint the workspace.
lint:
    pnpm lint

webversion:
    xdg-open ./orig/web/index.html

# Update the eingoldfish repository subtree from its main branch.
update-eingoldfish:
    git subtree pull --prefix=clones/eingoldfish https://github.com/eingoldfish/minimaschine main -m "Update eingoldfish minimaschine subtree"

link: build
    pnpm --dir packages/vsce link

# Update workspace dependencies to their latest versions using pnpm.
update-dependencies:
    pnpm --recursive --include-workspace-root update --latest

# Select dependency updates interactively using pnpm.
update-dependencies-interactive:
    pnpm --recursive --include-workspace-root update --latest --interactive
