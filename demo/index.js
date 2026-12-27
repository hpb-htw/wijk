import * as wasm from "wijk-wasm";

const q = [0.5, 0.5, 0.5, 0.5];
const v = [1, 0, 0]
const vp = wasm.rotate_vector(...q, v)
console.log(vp)

