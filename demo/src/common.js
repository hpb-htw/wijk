import JXG from "jsxgraph";
import "../node_modules/jsxgraph/distrib/jsxgraph.css";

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