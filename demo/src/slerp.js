import JXG from "jsxgraph";
import "../node_modules/jsxgraph/distrib/jsxgraph.css";

const START = [2, 0, 0];

// quaternion [w, x, y, z] from a unit axis and an angle in degrees
function fromAxisAngle([x, y, z], deg) {
    const half = (deg * Math.PI) / 360;
    const s = Math.sin(half);
    return [Math.cos(half), x * s, y * s, z * s];
}

async function main() {
    const { Quaternion, slerp } = await import("wijk-wasm");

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
        [[-3, 3], [-3, 3], [-3, 3]],
    ], { 
        projection: "parallel"
    });

    const slider = board.create("slider", [[-5, -6], [3, -6], [0, 0, 1]], {
        name: "t",
    });

    const q0 = new Quaternion(...fromAxisAngle([0, 0, 1], 90)); // x -> y
    const q1 = new Quaternion(...fromAxisAngle([0, 1, 0], 90)); // x -> -z

    function rotate(t) {
        const q = slerp(q0, q1, t);
        try {
            return Array.from(q.rotate_vector_and_normalize(START));
        } finally {
            q.free();
        }
    }

    // static geodesic: great-circle arc between the end points
    const a = rotate(0);
    const b = rotate(1);
    const r2 = a.reduce((sum, c, i) => sum + c * c, 0); // squared radius
    const cos = a.reduce((sum, c, i) => sum + c * b[i], 0) / r2;
    const omega = Math.acos(Math.max(-1, Math.min(1, cos)));

    const geodesic = (t, i) =>
        (Math.sin((1 - t) * omega) * a[i] + Math.sin(t * omega) * b[i]) / Math.sin(omega);

    const M = 100;
    const circle = Array.from({ length: M + 1 }, (_, k) => {
        const t = (k / M) * ((2 * Math.PI) / omega);
        return [0, 1, 2].map((i) => geodesic(t, i));
    });

    view.create("curve3d", [0, 1, 2].map((i) => circle.map((p) => p[i])),
        { 
            strokeColor: "purple", 
            strokeWidth: 1, 
            strokeOpacity: 0.5, 
            //dash: 2 
        }
    );


    function arrow(end, color) {
        view.create("line3d", [[0, 0, 0], end], {
            strokeColor: color,
            strokeWidth: 3,
            lastArrow: true,
        });
    }

    arrow(rotate(0), "blue");                  // t = 0
    arrow(rotate(1), "green");                 // t = 1

    let lastT, lastV;
    function current() {
        const t = slider.Value();
        if (t !== lastT) {
            lastT = t;
            lastV = rotate(t);
        }
        return lastV;
    }

    arrow(current, "red"); // replaces the old red arrow


    const N = 100;
    const path = Array.from({ length: N + 1 }, (_, i) => rotate(i / N));

    view.create("curve3d", [
        path.map((p) => p[0]),
        path.map((p) => p[1]),
        path.map((p) => p[2]),
    ], { strokeColor: "gold", strokeWidth: 2 });

    board.update();
}

main().catch(console.error);