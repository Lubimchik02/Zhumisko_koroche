// Собирает apps-script/Code.gs из apps-script/server.gs и index.html (то же, что build_code_gs.py).
// Запуск из корня репозитория:  node tools/build_code_gs.js
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const server = fs.readFileSync(path.join(root, "apps-script", "server.gs"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const lines = html.split("\n").map(l => JSON.stringify(l)).join(",\n");
const code = server + "var PAGE_HTML = [\n" + lines + '\n].join("\\n");\n';
fs.writeFileSync(path.join(root, "apps-script", "Code.gs"), code, "utf8");
console.log("apps-script/Code.gs собран:", code.length, "символов");
