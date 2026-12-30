const path = require("path");

module.exports = {
    mode: "development",
    experiments: { html: true, css: true, asyncWebAssembly: true },
    entry: {
        index: "./src/index.html",
        rotate: "./src/rotate.html",
        slerp: "./src/slerp.html",
        view: "./src/view.html",
        frame: "./src/frame.html",
        mirrors: "./src/mirrors.html",
    },    
    output: { clean: true }, // builds into dist/
    optimization: {
        splitChunks: { chunks: "all" },
        runtimeChunk: "single",
    },
    devServer: { hot: false, liveReload: false, client: false },
};