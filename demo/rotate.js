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

//////////
const AXIS = [1, 1, 1].map((c) => c / Math.sqrt(3)); // unit rotation axis
const START = [2, 0, 0];                             // vector to rotate

async function main() {
    // the wasm module has to be loaded asynchronously
    const { Quaternion } = await import("wijk-wasm");


    const board = JXG.JSXGraph.initBoard("board", {
        boundingbox: [-8, 8, 8, -8],
        axis: false,
        keepaspectratio: true,
        showCopyright: false,
        renderer: "canvas",
    });
    const view = board.create("view3d", [
        [-6, -3],
        [10, 10],
        [[-3, 3], [-3, 3], [-3, 3]]        
    ], { 
        projection: "parallel",
        xPlaneRear: { mesh3d: { visible: false } },
        yPlaneRear: { mesh3d: { visible: false } },
        zPlaneRear: { mesh3d: { visible: false } },
    });
    const angle = board.create("slider", [[-5, -6], [3, -6], [0, 90, 360]], {
        name: "angle (deg)",
    });

    // q = (cos(θ/2), axis * sin(θ/2))    
    function rotate(v, deg = angle.Value()) {
        const half = (deg * Math.PI) / 360;
        const s = Math.sin(half);
        const q = new Quaternion(Math.cos(half), AXIS[0] * s, AXIS[1] * s, AXIS[2] * s);
        try {
            return Array.from(q.rotate_vector_and_normalize(v));
        } finally {
            q.free();
        }
    }
    // path of the tip from 0° to the current angle; t runs from 0 to 1
    const tip = (t) => rotate(START, t * angle.Value());

    view.create("curve3d", [
        (t) => tip(t)[0],
        (t) => tip(t)[1],
        (t) => tip(t)[2],
        [0, 1],
    ], { strokeColor: "gold", strokeWidth: 3 });

    function arrow(end, color) {
        view.create("line3d", [[0, 0, 0], end], {
            strokeColor: color,
            strokeWidth: 3,
            lastArrow: true,
        });
    }

    arrow(AXIS.map((c) => 3 * c), "gray");  // rotation axis
    arrow(START, "blue");                   // original vector
    arrow(() => rotate(START), "red");      // rotated vector

    board.update();
}

main().catch(console.error);