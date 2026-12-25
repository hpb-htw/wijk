## Origin

<https://github.com/moble/quaternion/tree/main>

## Status

Experimental


## API changes

* Functions taking a quaternion first are now methods (q1.multiply(q2)).
* Scalar-first functions keep the C argument order (Quaternion::scalar_add(s, q)).
* `rotate_vector` returns a [f64; 3] instead of writing to an output parameter.
* `slerp` and `squad_evaluate` remain free functions.


## One deliberate fix: 

in the C code, `quaternion_rotate_vector_and_normalize` computes 

m = x² + y² + z² 

and leaves out w². 
That contradicts its own comment and gives wrong rotations, 
so the Rust version uses the full norm.

## Build

```sh
cargo install wasm-pack
wasm-pack build --release --target web
```


## Publish


To Crates.io

```sh
cargo test
cargo package --list      # see which files get uploaded
cargo publish --dry-run   # build the package without uploading
cargo publish
```

To NPM

```sh
wasm-pack build --scope htwsaar --release --target web 
wasm-pack login
wasm-pack publish --access=public
```

To NPM other name

```sh
wasm-pack build --out-dir pkg
npm pkg set name=wijk-wasm" --prefix pkg
npm publish
```