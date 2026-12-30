import JXG from "jsxgraph";
import "../node_modules/jsxgraph/distrib/jsxgraph.css";

const U = [1, 1, 1].map((c) => c / Math.sqrt(3)); // rotation axis
const V = [2, 0, 0];                             // the vector

// JSXGraph angles from a view matrix (rows: screen right, screen up, towards viewer)
function viewAngles([right, up, out]) {
    const el = Math.asin(Math.max(-1, Math.min(1, out[2])));
    let az = Math.atan2(out[0], out[1]);
    let bank = Math.atan2(right[2], up[2]);
    if (Math.hypot(out[0], out[1]) < 1e-8) { // looking straight up or down
        bank = 0;
        az = Math.atan2(right[1], -right[0]);
    }
    return { az: (az + 2 * Math.PI) % (2 * Math.PI), el, bank };
}

// view matrix of an observer sitting at V and looking at the origin
function viewFrom([x, y, z]) {
    const out = [x, y, z].map((c) => c / Math.hypot(x, y, z));
    const n = Math.hypot(out[0], out[1]); // V must not be parallel to the z-axis
    const right = [-out[1] / n, out[0] / n, 0];
    const up = [
        out[1] * right[2] - out[2] * right[1],
        out[2] * right[0] - out[0] * right[2],
        out[0] * right[1] - out[1] * right[0],
    ];
    return [right, up, out];
}

async function main() {
    const { Quaternion } = await import("wijk-wasm");

    function makeBoard(id, extra) {
        const board = JXG.JSXGraph.initBoard(id, {
            boundingbox: [-8, 8, 8, -8],
            keepaspectratio: true,
            renderer: "canvas",
            axis: false,
            showCopyright: false,
        });
        const view = board.create("view3d",
            [[-5, -4], [10, 10], [[-3, 3], [-3, 3], [-3, 3]]],
            { projection: "parallel", axesPosition: "none", ...extra });

        // the coordinate frame
        [["x", "red"], ["y", "green"], ["z", "blue"]].forEach(([name, color], i) => {
            const end = [0, 0, 0];
            end[i] = 2.5;
            view.create("line3d", [[0, 0, 0], end],
                { strokeColor: color, lastArrow: true });
            view.create("point3d", [end], { name, size: 0, withLabel: true });
        });
        view.create("line3d", [[0, 0, 0], U.map((c) => 3 * c)],
            { strokeColor: "gray", dash: 2, lastArrow: true });
        return { board, view };
    }

    const left = makeBoard("active", {});
    // the right view is driven by q only: no sliders, no dragging
    const locked = {
        slider: { min: -2 * Math.PI, max: 2 * Math.PI, visible: false },
        pointer: { enabled: false },
        keyboard: { enabled: false },
    };
    const right = makeBoard("passive", { az: locked, el: locked, bank: locked });

    const theta = left.board.create("slider", [[-6, -6], [2, -6], [0, 0, 360]],
        { name: "θ (deg)" });

    // q v q*
    function rotate(v) {
        const half = (theta.Value() * Math.PI) / 360;
        const s = Math.sin(half);
        const q = new Quaternion(Math.cos(half), U[0] * s, U[1] * s, U[2] * s);
        try {
            return Array.from(q.rotate_vector_and_normalize(v));
        } finally {
            q.free();
        }
    }

    // active: fixed frame, moving vector
    const Q = left.view.create("point3d", [() => rotate(V)],{ 
        name: "qvq*", withLabel: true 
    });
    left.view.create("line3d", [[0, 0, 0], Q],{ 
        strokeColor: "orange", strokeWidth: 3, lastArrow: true
    });
    left.view.create("point3d", [() => rotate(V)], { name: "qvq*", withLabel: true });

    // passive: the same point q v q*, but the camera turns with it
    const P = right.view.create("point3d", [() => rotate(V)],{ 
        name: "v (fixed)", size: 5, color: "orange", withLabel: true 
    });

    right.board.create("text", [-7, -6, () =>
        "coordinates of v: (" + [P.X(), P.Y(), P.Z()].map((c) => c.toFixed(2)).join(", ") + ")"
    ]);

    const M0 = viewFrom(V);
    function sync() {
        // view matrix M = M0 * R^-1, that is: rotate each row of M0 by q
        const { az, el, bank } = viewAngles(M0.map(rotate));
        right.view.bank_slide.setValue(bank);
        right.view.setView(az, el);
    }
    left.board.on("update", sync);
    sync();
}

main().catch(console.error);