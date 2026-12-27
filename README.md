## Origin

<https://github.com/moble/quaternion/tree/main>

## Status

Experimental


## API changes

* Functions taking a quaternion first are now methods (q1.multiply(q2)).
* Scalar-first functions keep the C argument order (Quaternion::scalar_add(s, q)).
* `rotate_vector` returns a [f64; 3] instead of writing to an output parameter.
* `slerp` and `squad_evaluate` remain free functions.


## Build

Initialize tool-chain after a fresh checkout:

```sh
rustup target add wasm32-unknown-unknown
cargo install just
cargo install --locked wasm-pack
```

Alternativ run 

```sh
just setup
```

## Publish

Use `justfile` to publish:

```sh
just publish-crate
just publish-npm
```



