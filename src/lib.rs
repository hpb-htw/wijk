#![doc = include_str!("../README.md")]

// #![warn(missing_docs)]

mod quaternion;
pub use quaternion::Quaternion;
pub use quaternion::slerp;


// Only compile the JS bindings for WebAssembly targets
/// Here goes doc for module wasm

#[cfg(any(target_arch = "wasm32", doc))]
pub mod wasm;




