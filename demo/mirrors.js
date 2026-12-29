// helpers shared by the JSXGraph demos

export const ORIGIN = [0, 0, 0];

export function createView(id) {
    const board = JXG.JSXGraph.initBoard(id, {
        boundingbox: [-8, 8, 8, -8],
        keepaspectratio: true,
        renderer: "canvas",
        axis: false,
        showCopyright: false,
    });
    const view = board.create("view3d",
        [[-5, -4], [10, 10], [[-3, 3], [-3, 3], [-3, 3]]],
        { projection: "parallel" });
    return { board, view };
}

// a labeled point with an arrow from the origin to it
export function vector(view, name, coords, color, attributes = {}) {
    const tip = view.create("point3d", [coords],
        { name, color, size: 2, withLabel: true });
    view.create("line3d", [ORIGIN, tip],
        { strokeColor: color, strokeWidth: 3, lastArrow: true, ...attributes });
    return tip;
}

export const coordsOf = (point) => [point.X(), point.Y(), point.Z()];

// ----- settings -----
const AXIS = [0, 0, 1]; // the line in which the mirrors meet
const V = [2, 0, 1];
const SIZE = 3;         // half width of the mirrors

// ----- mathematics -----
// reflection in the plane through the origin with unit normal n
function reflect(v, n) {
    const d = 2 * (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]);
    return v.map((c, i) => c - d * n[i]);
}

// unit normal of a mirror containing the z-axis, turned by phi
const normal = (phi) => [-Math.sin(phi), Math.cos(phi), 0];

async function main() {
    const { Quaternion } = await import("wijk-wasm");
    const { board, view } = createView("board");

    const slider = board.create("slider", [[-6, -6], [2, -6], [0, 45, 180]],
        { name: "mirror angle φ (deg)" });
    const phi = () => (slider.Value() * Math.PI) / 180;

    // q = cos φ + AXIS sin φ, so q v q* turns v by 2φ
    function rotate(v) {
        const s = Math.sin(phi());
        const q = new Quaternion(Math.cos(phi()), ...AXIS.map((c) => c * s));
        try {
            return Array.from(q.rotate_vector_and_normalize(v));
        } finally {
            q.free();
        }
    }

    // ----- drawing -----
    function mirror(angle, color) {
        const corner = (side, height) => view.create("point3d", [() => [
            side * SIZE * Math.cos(angle()),
            side * SIZE * Math.sin(angle()),
            height * SIZE,
        ]], { visible: false, withLabel: false });
        view.create("polygon3d",
            [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)],
            { fillColor: color, fillOpacity: 0.15 });
    }

    mirror(() => 0, "blue"); // mirror 1: the x-z plane
    mirror(phi, "green");    // mirror 2: turned by φ

    view.create("line3d", [[0, 0, -SIZE], [0, 0, SIZE]], { strokeColor: "gray" });

    vector(view, "v", V, "black");
    const once = vector(view, "v'", () => reflect(V, normal(0)), "blue", { dash: 2 });
    vector(view, "v''", () => reflect(coordsOf(once), normal(phi())), "green");

    // the quaternion result: a ring that must always surround v''
    view.create("point3d", [() => rotate(V)],
        { name: "qvq*", size: 8, fillOpacity: 0, strokeColor: "red", withLabel: false });

    board.create("text", [-7, 7, () =>
        `rotation angle 2φ = ${(2 * slider.Value()).toFixed(0)}° (red ring: q v q*)`]);
    board.update();
}

main().catch(console.error);