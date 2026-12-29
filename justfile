mod demo

# list all recipes (runs when you call `just` without arguments)
default:
    @just --list

setup:
    rustup target add wasm32-unknown-unknown
    cargo install --locked wasm-pack

# publish to crates.io
[confirm("Publish to crates.io? (y/N)")]
publish-crate: check-crate
    cargo publish

# test, list the packaged files and do a dry run
check-crate:
    cargo test
    cargo package --list
    cargo publish --dry-run

# publish to npmjs
[confirm("Publish to npm? (y/N)")]
publish-npm: build-npm
    wasm-pack publish --access=public

# build the docs and the npm package
build-npm:
    cargo doc --no-deps --target wasm32-unknown-unknown
    wasm-pack build --out-dir pkg --release --target bundler -- --features wasm
    npm pkg set name="wijk-wasm" --prefix pkg



