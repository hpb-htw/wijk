import * as wijk from "wijk-wasm";

console.log(wijk)

const fmt = (v) => Array.from(v, (c) => c.toFixed(3)).join(", ");

const demo_rotate_vector = () => {
    const q = new wijk.Quaternion(0.5, 0.5, 0.5, 0.5);
    const v = [1, 0, 0]
    const [x, y, z] = q.rotate_vector(v)
    console.log(x, y, z)
    q.free();
}

demo_rotate_vector();

const demo_rotate_vector_and_normalize = () => {
    const half = Math.PI / 4; // θ = 90°
    const q = new wijk.Quaternion(Math.cos(half), 0, 0, Math.sin(half));

    console.log(fmt(q.rotate_vector_and_normalize([1, 0, 0]))); // ≈ 0, 1, 0
    console.log(fmt(q.rotate_vector_and_normalize([0, 1, 0]))); // ≈ -1, 0, 0
    console.log(fmt(q.rotate_vector_and_normalize([0, 0, 1]))); // ≈ 0, 0, 1 (on the axis)

    // A non-unit quaternion gives the same rotation
    const q2 = new wijk.Quaternion(2 * Math.cos(half), 0, 0, 2 * Math.sin(half));
    console.log(fmt(q2.rotate_vector_and_normalize([3, 0, 0]))); // ≈ 0, 3, 0
}

demo_rotate_vector_and_normalize();