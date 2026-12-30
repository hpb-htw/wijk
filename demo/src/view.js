import * as THREE from "three";
import JXG from "jsxgraph";
import "../node_modules/jsxgraph/distrib/jsxgraph.css";


// quaternion [w, x, y, z] from a unit axis and an angle in degrees
function axisAngle([x, y, z], deg) {
    const h = (deg * Math.PI) / 360;
    const s = Math.sin(h);
    return [Math.cos(h), x * s, y * s, z * s];
}

// Hamilton product a * b
function mul([a, b, c, d], [e, f, g, h]) {
    return [
        a * e - b * f - c * g - d * h,
        a * f + b * e + c * h - d * g,
        a * g - b * h + c * e + d * f,
        a * h + b * g - c * f + d * e,
    ];
}

async function main() {
    const { Quaternion } = await import("wijk-wasm");

    // ----- what the observer sees (Three.js default: y is up, camera looks along -z) -----
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4f4f4);
    scene.add(new THREE.GridHelper(20, 20));

    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 100);
    camera.position.set(0, 1.5, 0); // the fixed point of view

    // one colored cube in each direction
    const ahead = "blue";
    const right = "red";
    const left = "orange";
    const behind = "green";
    const above = "purple";

    const landmarks = [
        [[0, 1.5, -6], ahead],
        [[6, 1.5, 0], right],
        [[-6, 1.5, 0], left],
        [[0, 1.5, 6], behind],
        [[0, 7, 0], above],
    ];
    for (const [pos, color] of landmarks) {
        const cube = new THREE.Mesh(
            new THREE.BoxGeometry(1, 1, 1),
            new THREE.MeshBasicMaterial({ color })
        );
        cube.position.set(...pos);
        cube.add(new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry),
            new THREE.LineBasicMaterial({ color: "black" })));
        scene.add(cube);
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(500, 500);
    document.getElementById("eye").append(renderer.domElement);

    // ----- the camera frame seen from outside (JSXGraph) -----
    const board = JXG.JSXGraph.initBoard("board", {
        boundingbox: [-8, 8, 8, -8],
        keepaspectratio: true,
        renderer: "canvas",
        axis: false,
        showCopyright: false,
    });
    const view = board.create("view3d",
        [[-5, -3], [10, 10], [[-3, 3], [-3, 3], [-3, 3]]],
        { projection: "parallel" });

    const slider = (y, name, min, max) =>
        board.create("slider", [[-6, y], [2, y], [min, 0, max]], { name });
    const yaw = slider(-4.5, "yaw", -180, 180);
    const pitch = slider(-5.8, "pitch", -90, 90);
    const roll = slider(-7.1, "roll", -180, 180);

    // order: first yaw, then pitch, then roll (each about the camera's own axis)
    const orientation = () =>
        mul(mul(axisAngle([0, 1, 0], yaw.Value()),
                axisAngle([1, 0, 0], pitch.Value())),
            axisAngle([0, 0, 1], roll.Value()));

    function rotate(v) {
        const q = new Quaternion(...orientation());
        try {
            return Array.from(q.rotate_vector_and_normalize(v));
        } finally {
            q.free();
        }
    }

    // display only: JSXGraph draws its z-axis upwards, Three.js its y-axis
    const toJsx = ([x, y, z]) => [x, -z, y];
    const axes = [
        [[2.5, 0, 0], "red", "x (right)"],
        [[0, 2.5, 0], "green", "y (up)"],
        [[0, 0, 2.5], "blue", "z (back)"],
    ];
    for (const [e, color, name] of axes) {
        view.create("line3d", [[0, 0, 0], toJsx(e)],
            { strokeColor: color, strokeWidth: 1, dash: 2, lastArrow: true });
        const tip = () => toJsx(rotate(e));
        view.create("line3d", [[0, 0, 0], tip],
            { strokeColor: color, strokeWidth: 3, lastArrow: true });
        view.create("point3d", [tip], { name, size: 1, withLabel: true });
    }

    function draw() {
        const [w, x, y, z] = orientation();
        camera.quaternion.set(x, y, z, w); // Three.js order: x, y, z, w
        renderer.render(scene, camera);
    }
    // start like the default camera: x right, y up, z towards you (slightly from above)
    view.setView(Math.PI, 0.3);
    board.on("update", draw);
    board.update();
    draw();
}

main().catch(console.error);