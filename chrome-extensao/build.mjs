// Gera a pasta dist/, que é a que você carrega no Chrome.
import { build } from "esbuild";
import { cpSync, mkdirSync, rmSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
const comum = { bundle: true, target: "chrome120", minify: false, legalComments: "none", logLevel: "info" };
await build({ ...comum, entryPoints: ["src/background.js"], outfile: "dist/background.js", format: "esm", minify: true }); // compacta: inclui a biblioteca da Anthropic
await build({ ...comum, entryPoints: ["src/conteudo.js"], outfile: "dist/conteudo.js", format: "iife" });
await build({ ...comum, entryPoints: ["src/opcoes.js"], outfile: "dist/opcoes.js", format: "iife" });
await build({ ...comum, entryPoints: ["src/popup.js"], outfile: "dist/popup.js", format: "iife" });
cpSync("src/manifest.json", "dist/manifest.json");
cpSync("src/popup.html", "dist/popup.html");
cpSync("src/opcoes.html", "dist/opcoes.html");
cpSync("src/icones", "dist/icones", { recursive: true });
cpSync("src/_locales", "dist/_locales", { recursive: true });
console.log("Pronto: carregue a pasta dist no Chrome.");
