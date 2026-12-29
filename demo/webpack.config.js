const path = require("path");

module.exports = {
    mode: "development",
    experiments: { html: true, css: true, asyncWebAssembly: true },
    entry: {
        index: "./index.html",
        rotate: "./rotate.html",
        slerp: "./slerp.html",
        view: "./view.html",
        frame: "./frame.html",
        mirrors: "./mirrors.html",
    },    
    output: { clean: true }, // builds into dist/
    devServer: { hot: false, liveReload: false, client: false },
};