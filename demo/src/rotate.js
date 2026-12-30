import JXG from "jsxgraph";
import "../node_modules/jsxgraph/distrib/jsxgraph.css";

const AXIS = [1, 1, 1].map((c) => c / Math.sqrt(3)); // unit rotation axis u
const START = [2, 0, 0];                             // vector v to rotate

const dot = (a, b) => a.reduce((sum, c, i) => sum + c * b[i], 0);
// decomposition v = v_p + v_o
const V_P = AXIS.map((c) => dot(START, AXIS) * c);  // parallel to u
const V_O = START.map((c, i) => c - V_P[i]);        // orthogonal to u

// colors, named after what they show
const AXIS_COLOR = "gray";
const VECTOR_COLOR = "blue";
const PARALLEL_COLOR = "purple";
const ORTHOGONAL_COLOR = "green";
const ROTATED_COLOR = "red";
const PATH_COLOR = "gold";


async function main() {
    // the wasm module has to be loaded asynchronously
    const { Quaternion } = await import("wijk-wasm");

    // q = (cos(θ/2), axis * sin(θ/2))
    function rotate(v, axis, deg ) {
        const half = (deg * Math.PI) / 360;
        const s = Math.sin(half);
        const q = new Quaternion(Math.cos(half), ...axis.map((c) => c * s));
        try {
            return Array.from(q.rotate_vector_and_normalize(v));
        } finally {
            q.free();
        }
    }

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
        projection: "parallel",
        xPlaneRear: { mesh3d: { visible: false } },
        yPlaneRear: { mesh3d: { visible: false } },
        zPlaneRear: { mesh3d: { visible: false } },
    });
    const angle = board.create("slider", [[-5, -6], [3, -6], [0, 90, 360]], {
        name: "angle (deg)",
    });

    
    // path of the tip from 0° to the current angle; t runs from 0 to 1
    const tip = (t) => rotate(START, AXIS, t * angle.Value());

    view.create("curve3d", [
        (t) => tip(t)[0],
        (t) => tip(t)[1],
        (t) => tip(t)[2],
        [0, 1],
    ], { strokeColor: PATH_COLOR, strokeWidth: 3 });

    function arrow(end, color, attributes = {}) {
        view.create("line3d", [[0, 0, 0], end], {
            strokeColor: color,
            strokeWidth: 3,
            lastArrow: true,
            ...attributes,
        });
    }

    const rotated = () => rotate(START,AXIS, angle.Value() );
    const rotatedO = () => rotate(V_O, AXIS, angle.Value() );

    arrow(AXIS.map((c) => 3 * c), AXIS_COLOR, { strokeWidth: 1 });
    arrow(START, VECTOR_COLOR);
    arrow(V_P, PARALLEL_COLOR);
    arrow(V_O, ORTHOGONAL_COLOR, { dash: 2 });
    arrow(rotatedO, ORTHOGONAL_COLOR);
    arrow(rotated, ROTATED_COLOR);

    // shows v_p + v_o: shift v_o to the tip of v_p
    view.create("line3d", [V_P, START], { strokeColor: ORTHOGONAL_COLOR, dash: 2 });
    view.create("line3d", [V_P, rotated], { strokeColor: ORTHOGONAL_COLOR, dash: 2 });

    board.update();
}

main().catch(console.error);