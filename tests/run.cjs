"use strict";
// Reuse the browser's deterministic simulation checks without a DOM or packages.
// Web Audio, real keyboard events and rendering still require a browser.
const path = require("node:path");
const fs = require("node:fs");
const vm = require("node:vm");
const output = {textContent:""};
const context = vm.createContext({document:{getElementById:()=>output}});
context.window = context;
context.allRoutes = process.argv.includes("--all-routes");
for (const name of ["../js/world.js", "../js/road.js", "../js/bosses.js", "../js/game.js",
                    "checks.js", "boss-checks.js", "road-checks.js"]) {
  const filename = path.resolve(__dirname, name);
  vm.runInContext(fs.readFileSync(filename, "utf8"), context, {filename});
}
const failures = context.checkResults.filter(check => !check.pass);
console.log(output.textContent);
console.log("\n"+context.checkResults.length+" simulation checks, "+failures.length+" failed.");
if (failures.length) process.exitCode = 1;
