// Modo automático: roda só nos sites que você escolheu nas opções.
// Quando você para de digitar por 2 segundos, revisa o campo e mostra uma sugestão para aceitar ou ignorar.
import { dadoSensivel, palavrasQueMudaram } from "./comum.js";
import { t, definirIdioma, idiomaDe } from "./i18n.js";
chrome.storage.local.get("idiomaInterface").then((c) => definirIdioma(idiomaDe(c.idiomaInterface))).catch(() => {});

const ESPERA_MS = 2000;
const MIN_PALAVRAS = 5;
const MAX_CARACTERES = 4000;
const revisados = new WeakMap(); // campo -> último texto já revisado
let timer = null;

function campoEditavel(el) {
  if (!el || !(el instanceof HTMLElement)) return null;
  if (el.tagName === "TEXTAREA") return el;
  if (el.tagName === "INPUT") return null; // campos curtos (busca, login, e-mail, senha) ficam de fora
  const ce = el.closest('[contenteditable="true"], [contenteditable=""], [contenteditable="plaintext-only"]');
  return ce instanceof HTMLElement ? ce : null;
}
const lerTexto = (el) => (el.tagName === "TEXTAREA" ? el.value : el.innerText).replace(/\u00a0/g, " ");

function proibido(el) {
  const ac = (el.getAttribute("autocomplete") || "").toLowerCase();
  return /cc-|password|one-time-code/.test(ac) || el.closest("form[action*='login'], form[action*='signin'], [aria-label*='senha' i], [aria-label*='password' i]");
}

// Só uma vez por página (o popup pode ligar o script numa aba que já estava aberta).
if (!globalThis.__revisorAuto) globalThis.__revisorAuto = true, document.addEventListener("input", (ev) => {
  const el = campoEditavel(ev.target);
  if (!el) return;
  fecharBalao();
  clearTimeout(timer);
  timer = setTimeout(() => revisarCampo(el), ESPERA_MS);
}, true);

async function revisarCampo(el) {
  if (!document.contains(el) || proibido(el)) return;
  const texto = lerTexto(el).trim();
  if (texto.split(/\s+/).length < MIN_PALAVRAS || texto.length > MAX_CARACTERES) return;
  if (revisados.get(el) === texto) return;
  revisados.set(el, texto);
  if (dadoSensivel(texto)) return;
  let r;
  try { r = await chrome.runtime.sendMessage({ tipo: "revisar", modo: "corrigir", texto }); } catch { return; }
  if (!r || r.erro) { if (r?.erro && !r.silencioso) mostrarBalao(el, null, r.erro); return; }
  const novo = (r.texto || "").trim();
  if (!novo || novo === texto) return;
  if (lerTexto(el).trim() !== texto) return; // você continuou digitando: a sugestão ficou velha
  revisados.set(el, novo);
  mostrarBalao(el, novo, null, texto, r.reserva);
}

// ---------- balão de sugestão (Shadow DOM para o site não bagunçar o visual) ----------
let host = null;
function fecharBalao() { host?.remove(); host = null; }

const ESTILO = `
  .b{width:340px;background:#fff;color:#1b1f2a;border:1px solid #d5dae5;border-radius:14px;box-shadow:0 8px 28px #0003;font:14px/1.4 "Segoe UI",system-ui,sans-serif;padding:10px 12px}
  .t{font-weight:600;margin-bottom:6px;display:flex;align-items:center;gap:6px}
  .t img{width:18px;height:18px}
  .x{max-height:140px;overflow:auto;white-space:pre-wrap;background:#f4f6fb;border-radius:8px;padding:8px}
  .a{display:flex;gap:8px;justify-content:flex-end;margin-top:8px;align-items:center}
  .a span{flex:1;color:#5d6678}
  button{border:1px solid #c9cfdb;background:#fff;color:#1b1f2a;border-radius:8px;padding:5px 12px;cursor:pointer;font:inherit}
  button.ok{background:#2463d6;color:#fff;border-color:#2463d6}
  del{color:#c5221f} ins{color:#1e8e3e;text-decoration:none;font-weight:600}
  del+ins{margin-left:4px}
  .r{font-size:12px;color:#5d6678;margin:-2px 0 6px}
  .curto{width:auto;padding:8px 10px}
  .curto .a{margin:0}
  @media (prefers-color-scheme: dark){
    .b{background:#1d2029;color:#e7e9ef;border-color:#2c303c} .x{background:#14161c}
    button{background:#1d2029;color:#e7e9ef;border-color:#3a3f4d} .a span{color:#9aa3b5}
    del{color:#f28b82} ins{color:#81c995}
  }`;
const ICONE = chrome.runtime.getURL("icones/correcao64.png"); // check de pena: a marca de correção

function novoHost(el, largura = 340) {
  fecharBalao();
  host = document.createElement("div");
  host.style.cssText = "position:fixed;z-index:2147483647;";
  const r = el.getBoundingClientRect();
  host.style.left = Math.max(8, Math.min(r.right - largura, window.innerWidth - largura - 8)) + "px";
  host.style.top = Math.min(r.bottom + 6, window.innerHeight - 220) + "px";
  const sh = host.attachShadow({ mode: "closed" });
  document.documentElement.appendChild(host);
  return sh;
}

function mostrarBalao(el, novo, erro, original, reserva = "") {
  const sh = novoHost(el);
  sh.innerHTML = `<style>${ESTILO}</style>
    <div class="b">
      <div class="t"><img src="${ICONE}" alt="">${erro ? t("Fixa: erro") : t("Sugestão da Fixa")}</div>
      ${reserva ? '<div class="r"></div>' : ""}
      <div class="x"></div>
      <div class="a">${erro ? `<button class="no">${t("Fechar")}</button>` : `<button class="no">${t("Ignorar")}</button><button class="ok">${t("Aplicar")}</button>`}</div>
    </div>`;
  const caixa = sh.querySelector(".x");
  if (erro) caixa.textContent = erro;
  else caixa.append(...diff(original, novo));
  if (reserva) sh.querySelector(".r").textContent = reserva;
  sh.querySelector(".no").onclick = erro ? fecharBalao : () => oferecerProteger(el, original, novo);
  const ok = sh.querySelector(".ok");
  if (ok) ok.onclick = () => { if (trocarTexto(el, original, novo)) mostrarDesfazer(el, original, novo); else fecharBalao(); };
}

// Depois de aplicar: "Desfazer" por 8 segundos.
function mostrarDesfazer(el, original, novo) {
  const sh = novoHost(el, 260);
  sh.innerHTML = `<style>${ESTILO}</style>
    <div class="b curto"><div class="a"><span>${t("✓ Correção aplicada")}</span><button class="no">${t("Desfazer")}</button></div></div>`;
  const meu = host;
  sh.querySelector(".no").onclick = () => { trocarTexto(el, novo, original); revisados.set(el, original); oferecerProteger(el, original, novo); };
  setTimeout(() => { if (host === meu) fecharBalao(); }, 8000);
}

// Você recusou a sugestão: se a IA mexeu num nome ou sigla, oferece protegê-lo (vale também no Windows).
async function oferecerProteger(el, original, novo) {
  const { palavrasProtegidas = [] } = await chrome.storage.local.get("palavrasProtegidas").catch(() => ({}));
  const p = palavrasQueMudaram(original, novo).find((w) => !palavrasProtegidas.includes(w));
  if (!p) return fecharBalao();
  const sh = novoHost(el, 320);
  sh.innerHTML = `<style>${ESTILO}</style>
    <div class="b curto"><div class="a"><span></span><button class="no">${t("Não")}</button><button class="ok">${t("Proteger")}</button></div></div>`;
  const span = sh.querySelector("span");
  span.textContent = t("Proteger \"{p}\" para a IA nunca mudar?", { p });
  const meu = host;
  sh.querySelector(".no").onclick = fecharBalao;
  sh.querySelector(".ok").onclick = async () => {
    await chrome.runtime.sendMessage({ tipo: "proteger", palavra: p }).catch(() => {});
    span.textContent = t("✓ \"{p}\" protegida", { p });
    sh.querySelector(".a").querySelectorAll("button").forEach((b) => b.remove());
    setTimeout(() => { if (host === meu) fecharBalao(); }, 1800);
  };
  setTimeout(() => { if (host === meu) fecharBalao(); }, 9000);
}
// Troca o texto do campo, só se ele ainda for o esperado. Usa insertText para o site perceber (e o Ctrl+Z funcionar).
function trocarTexto(el, esperado, novo) {
  if (lerTexto(el).trim() !== esperado.trim()) return false;
  el.focus();
  if (el.tagName === "TEXTAREA") el.select();
  else { const rg = document.createRange(); rg.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(rg); }
  if (!document.execCommand("insertText", false, novo) && el.tagName === "TEXTAREA") {
    el.value = novo; el.dispatchEvent(new Event("input", { bubbles: true }));
  }
  return true;
}

// Diferença palavra a palavra (o que saiu em vermelho, o que entrou em verde).
function diff(a, b) {
  const x = a.split(/(\s+)/), y = b.split(/(\s+)/);
  if (x.length * y.length > 250000) { const s = document.createElement("span"); s.textContent = b; return [s]; }
  const L = Array.from({ length: x.length + 1 }, () => new Uint16Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--)
    L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0;
  const add = (tag, t) => { const e = document.createElement(tag); e.textContent = t; out.push(e); };
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) { add("span", x[i]); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) add("del", x[i++]);
    else add("ins", y[j++]);
  }
  while (i < x.length) add("del", x[i++]);
  while (j < y.length) add("ins", y[j++]);
  return out;
}
