import { lerConfig, lerProvedor, hostBloqueado, dadoSensivel, contarUso, tomDoSite, guardarNoHistorico, sincronizarComWindows,
  registrarEstatistica, salvarCompartilhado,
  VERSAO_BLOQUEIOS, novosBloqueiosDesde } from "./comum.js";
import { t, definirIdioma, idiomaDe, idiomasDeTraducao, sigla } from "./i18n.js";
import { revisar as revisarIA, listarModelos } from "./ia.js";

const hostDe = (url) => { try { return new URL(url).hostname; } catch { return ""; } };
// Avisos e erros no idioma escolhido nas opções (ou no do Chrome).
async function prepararIdioma() { const cfg = await lerConfig(); definirIdioma(idiomaDe(cfg.idiomaInterface)); return cfg; }

// Revisa com o provedor escolhido nas opções (Gemini, Claude, OpenAI, Mistral, Ollama, LM Studio...),
// no tom do site, com o seu estilo e sem mexer nas palavras protegidas. Guarda no histórico local.
// Se a IA falhar, tenta a reserva local (Ollama ou LM Studio abertos). Devolve { novo, reserva }.
// reserva: texto curto dizendo que a reserva foi usada e por quê ("" quando não foi).
async function revisar(texto, modo, url = "", { semReserva = false } = {}) { // semReserva: é o "Testar conexão", que também não conta como erro seu
  const cfg = await prepararIdioma();
  const site = hostDe(url);
  const op = { estilo: cfg.estilo, protegidas: cfg.palavrasProtegidas, tom: tomDoSite(site, cfg.tomPorSite),
    meuIdioma: cfg.meuIdioma, traduzirPara: cfg.traduzirPara };
  let novo, reserva = "";
  try {
    novo = await revisarIA(texto, modo, op);
  } catch (e) {
    const r = !semReserva && cfg.reservaLocal ? await acharReservaLocal() : null;
    if (!r) throw e;
    novo = await revisarIA(texto, modo, { ...op, provedor: r.id, modelo: r.modelo });
    reserva = t("Corrigido com {n} (reserva). Motivo: {m}", { n: r.nome, m: e.message });
  }
  if (url && novo && novo !== texto.trim()) await guardarNoHistorico({ site, modo, original: texto, novo });
  if (!semReserva && modo === "corrigir" && novo && novo !== texto.trim()) await registrarEstatistica(texto, novo);
  return { novo, reserva };
}
// Ollama ou LM Studio abertos neste computador, com algum modelo (só se a extensão já pode acessar localhost).
async function acharReservaLocal() {
  if ((await lerProvedor()).local) return null;
  if (!(await chrome.permissions.contains({ origins: ["http://localhost/*"] }))) return null;
  for (const id of ["ollama", "lmstudio"]) {
    try {
      const lista = (await listarModelos(id)).filter((m) => !/embed/i.test(m));
      if (!lista.length) continue;
      const p = await lerProvedor(id);
      return { id, nome: p.nome, modelo: lista.includes(p.modelo) ? p.modelo : lista[0] };
    } catch {}
  }
  return null;
}

async function verificarPermitido(url, texto) {
  const cfg = await prepararIdioma();
  let host = "";
  try { host = new URL(url).hostname; } catch {}
  if (hostBloqueado(host, cfg.sitesBloqueados)) return t("Desativado neste site ({h}). Nada foi enviado.", { h: host });
  const s = dadoSensivel(texto);
  if (s) return t("O texto parece ter {s}. Nada foi enviado.", { s: t(s) });
  return null;
}

// Mensagens do script das páginas (modo automático).
chrome.runtime.onMessage.addListener((msg, sender, responder) => {
  if (msg?.tipo !== "revisar") return;
  (async () => {
    const motivo = await verificarPermitido(sender.tab?.url || sender.url, msg.texto);
    if (motivo) return { erro: motivo, silencioso: true };
    let host = "";
    try { host = new URL(sender.tab?.url || sender.url).hostname; } catch {}
    const { sitesPausados = [] } = await chrome.storage.local.get("sitesPausados");
    if (sitesPausados.includes(host)) return { erro: t("Pausado neste site."), silencioso: true };
    const cfg = await lerConfig();
    const n = await contarUso();
    // No Ollama e no LM Studio não há cota nem custo: o limite só vale para provedores na nuvem.
    const { local } = await lerProvedor();
    if (!local && n > cfg.limiteDiario) return { erro: t("Limite diário de correções automáticas atingido."), silencioso: true };
    const r = await revisar(msg.texto, msg.modo || "corrigir", sender.tab?.url || sender.url);
    return { texto: r.novo, reserva: r.reserva };
  })().then(responder, (e) => responder({ erro: e.message }));
  return true;
});

// ---------- atalho e menu do botão direito (qualquer site, só quando você pede) ----------
// Menu do botão direito, no idioma da interface e com o par de tradução escolhido (ex.: PT ⇄ EN).
async function criarMenus() {
  const cfg = await prepararIdioma();
  const { meu, para } = idiomasDeTraducao(cfg);
  await chrome.contextMenus.removeAll();
  chrome.contextMenus.create({ id: "pai", title: "Fixa", contexts: ["selection", "editable"] });
  for (const [id, title] of [["corrigir", t("Corrigir")], ["formal", t("Formal")], ["curto", t("Mais curto")], ["simples", t("Mais simples")],
    ["traduzir", t("Traduzir ({a} ⇄ {b})", { a: sigla(meu), b: sigla(para) })]]) {
    chrome.contextMenus.create({ id, parentId: "pai", title, contexts: ["selection", "editable"] });
  }
}
chrome.storage.onChanged.addListener((m) => { if (m.idiomaInterface || m.meuIdioma || m.traduzirPara) criarMenus(); });

chrome.runtime.onInstalled.addListener(() => {
  criarMenus();
  atualizarBloqueios().then(sincronizarSitesAutomaticos);
  sincronizarComWindows();
});

// Soma os sites novos da lista padrão à lista salva, uma única vez por versão.
// Assim um site que você desbloqueou não volta sozinho.
async function atualizarBloqueios() {
  const { sitesBloqueados, bloqueiosVersao } = await chrome.storage.local.get(["sitesBloqueados", "bloqueiosVersao"]);
  if ((bloqueiosVersao || 1) >= VERSAO_BLOQUEIOS) return;
  const mudar = { bloqueiosVersao: VERSAO_BLOQUEIOS };
  if (Array.isArray(sitesBloqueados)) mudar.sitesBloqueados = [...new Set([...sitesBloqueados, ...novosBloqueiosDesde(bloqueiosVersao || 1)])];
  await chrome.storage.local.set(mudar);
}
// "Corrigir sozinho aqui" no popup: quando o Chrome dá a permissão, entra na lista e já liga na aba aberta.
chrome.permissions.onAdded.addListener(async ({ origins = [] }) => {
  const { ligarPendente } = await chrome.storage.local.get("ligarPendente");
  if (!ligarPendente || !origins.includes(`https://${ligarPendente.host}/*`)) return;
  await chrome.storage.local.remove("ligarPendente");
  const cfg = await lerConfig();
  await chrome.storage.local.set({ sitesAutomaticos: [...new Set([...cfg.sitesAutomaticos, ligarPendente.host])] });
  await sincronizarSitesAutomaticos();
  await chrome.scripting.executeScript({ target: { tabId: ligarPendente.tabId }, files: ["conteudo.js"] }).catch(() => {});
  await chrome.action.setBadgeText({ tabId: ligarPendente.tabId, text: "" }).catch(() => {});
});
chrome.runtime.onStartup.addListener(() => { sincronizarSitesAutomaticos(); sincronizarComWindows().then(criarMenus); });
chrome.contextMenus.onClicked.addListener((info, tab) => revisarNaAba(tab, info.menuItemId));
chrome.commands.onCommand.addListener((cmd, tab) => { if (cmd === "corrigir-campo") revisarNaAba(tab, "corrigir"); });

// Funções injetadas na página (rodam lá, não aqui).
function pegarTextoDaPagina() {
  const el = document.activeElement;
  const sel = window.getSelection()?.toString() || "";
  if (el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && el.type === "text"))) {
    const s = el.value.slice(el.selectionStart, el.selectionEnd);
    return { texto: s || el.value, inteiro: !s };
  }
  if (sel) return { texto: sel, inteiro: false };
  if (el && el.isContentEditable) return { texto: el.innerText, inteiro: true };
  return { texto: "", inteiro: false };
}
function colocarTextoNaPagina(novo, inteiro) {
  const el = document.activeElement;
  if (el && (el.tagName === "TEXTAREA" || el.tagName === "INPUT")) {
    if (inteiro) el.select();
    el.focus();
    if (!document.execCommand("insertText", false, novo)) {
      el.setRangeText(novo, el.selectionStart, el.selectionEnd, "end");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    return;
  }
  if (inteiro && el && el.isContentEditable) {
    const r = document.createRange(); r.selectNodeContents(el);
    const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  document.execCommand("insertText", false, novo);
}
function avisar(msg) {
  const d = document.createElement("div");
  d.textContent = "Fixa: " + msg;
  d.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#1b1f2a;color:#fff;padding:10px 14px;border-radius:10px;font:14px system-ui;box-shadow:0 4px 16px #0004;max-width:360px";
  document.documentElement.appendChild(d);
  setTimeout(() => d.remove(), 4000);
}

async function revisarNaAba(tab, modo) {
  if (!tab?.id) return;
  const exec = (func, args = []) => chrome.scripting.executeScript({ target: { tabId: tab.id }, func, args }).then((r) => r[0]?.result);
  const aviso = (m) => exec(avisar, [m]).catch(() => {});
  try {
    const { texto, inteiro } = await exec(pegarTextoDaPagina);
    await prepararIdioma();
    if (!texto?.trim()) return aviso(t("selecione um texto ou clique num campo de texto."));
    const motivo = await verificarPermitido(tab.url, texto);
    if (motivo) return aviso(motivo);
    aviso(t("revisando…"));
    const { novo, reserva } = await revisar(texto, modo, tab.url);
    await contarUso("manual");
    if (!novo) return aviso(t("a IA devolveu um texto vazio. Nada foi alterado."));
    if (novo === texto.trim()) return aviso(reserva || t("nenhum erro encontrado."));
    await exec(colocarTextoNaPagina, [novo, inteiro]);
    if (reserva) aviso(reserva);
    else await aprenderComUso(tab, modo, exec);
  } catch (e) {
    aviso(e.message);
  }
}

// ---------- a Fixa aprende com o uso e oferece atalhos (uma vez por site) ----------
// 3 usos manuais num site: oferece ligar a correção automática. 2 vezes "Formal": oferece deixar o site sempre formal.
async function aprenderComUso(tab, modo, exec) {
  const host = hostDe(tab.url);
  if (!host || !tab.url.startsWith("https://")) return;
  const { usoPorSite = {}, jaOferecido = [] } = await chrome.storage.local.get(["usoPorSite", "jaOferecido"]);
  const u = (usoPorSite[host] ||= { manual: 0, formal: 0 });
  u.manual++; if (modo === "formal") u.formal++;
  await chrome.storage.local.set({ usoPorSite });
  const cfg = await lerConfig();
  let oferta = null;
  if (u.formal >= 2 && !tomDoSite(host, cfg.tomPorSite) && !jaOferecido.includes("tom:" + host))
    oferta = { chave: "tom:" + host, texto: t("Você sempre usa \"Formal\" em {h}. Deixar este site sempre formal?", { h: host }), acao: "tom", sim: t("Sempre formal") };
  else if (u.manual >= 3 && !cfg.sitesAutomaticos.includes(host) && !jaOferecido.includes("auto:" + host))
    oferta = { chave: "auto:" + host, texto: t("Você já usou a Fixa 3 vezes em {h}. Quer que ela corrija sozinha aqui?", { h: host }), acao: "auto", sim: t("Sim, ligar"),
      depois: t("Clique na arara ✨ na barra do Chrome e em \"Corrigir sozinho aqui\".") };
  if (!oferta) return;
  await chrome.storage.local.set({ jaOferecido: [...jaOferecido, oferta.chave] });
  if (oferta.acao === "auto") await chrome.action.setBadgeText({ tabId: tab.id, text: "✨" }).catch(() => {});
  await exec(oferecer, [oferta.texto, oferta.sim, t("Agora não"), oferta.acao, host, oferta.depois || ""]).catch(() => {});
}
// Injetada na página: caixinha com "sim" e "agora não".
function oferecer(texto, sim, nao, acao, host, depois) {
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#1b1f2a;color:#fff;padding:12px 14px;border-radius:12px;font:14px/1.4 system-ui;box-shadow:0 4px 16px #0004;max-width:360px";
  const p = document.createElement("div"); p.textContent = "Fixa: " + texto;
  const linha = document.createElement("div"); linha.style.cssText = "display:flex;gap:8px;justify-content:flex-end;margin-top:10px";
  const botao = (rot, principal) => { const b = document.createElement("button"); b.textContent = rot;
    b.style.cssText = `font:inherit;border-radius:8px;padding:5px 12px;cursor:pointer;border:1px solid ${principal ? "#2463d6" : "#4a5060"};background:${principal ? "#2463d6" : "transparent"};color:#fff`; return b; };
  const bNao = botao(nao, false), bSim = botao(sim, true);
  bNao.onclick = () => d.remove();
  bSim.onclick = () => {
    chrome.runtime.sendMessage({ tipo: "oferta", acao, host });
    if (depois) { p.textContent = "Fixa: " + depois; linha.remove(); setTimeout(() => d.remove(), 8000); } else d.remove();
  };
  linha.append(bNao, bSim); d.append(p, linha);
  document.documentElement.appendChild(d);
  setTimeout(() => d.remove(), 15000);
}

// ---------- registra o script automático só nos sites escolhidos ----------
export async function sincronizarSitesAutomaticos() {
  const cfg = await lerConfig();
  const origens = cfg.sitesAutomaticos
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s && !hostBloqueado(s, cfg.sitesBloqueados))
    .map((s) => `https://${s}/*`);
  const permitidas = [];
  for (const o of origens) if (await chrome.permissions.contains({ origins: [o] })) permitidas.push(o);
  try { await chrome.scripting.unregisterContentScripts({ ids: ["auto"] }); } catch {}
  if (permitidas.length) {
    await chrome.scripting.registerContentScripts([{ id: "auto", js: ["conteudo.js"], matches: permitidas, runAt: "document_idle", allFrames: false }]);
  }
}
chrome.runtime.onMessage.addListener((msg, _s, responder) => {
  if (msg?.tipo === "testar") {
    prepararIdioma().then(() => revisar(t("Eu vai na praia amanha, se nao chover."), "corrigir", "", { semReserva: true }))
      .then((r) => responder({ texto: r.novo }), (e) => responder({ erro: e.message }));
    return true;
  }
  // Respostas às ofertas da página e ao "Proteger esta palavra?".
  if (msg?.tipo === "oferta" && msg.host) {
    (async () => {
      const cfg = await lerConfig();
      if (msg.acao === "tom") await chrome.storage.local.set({ tomPorSite: { ...cfg.tomPorSite, [msg.host]: "formal" } });
      if (msg.acao === "auto") await chrome.action.openPopup().catch(() => {});
    })();
    return;
  }
  if (msg?.tipo === "proteger" && typeof msg.palavra === "string" && msg.palavra.trim().length <= 60) {
    lerConfig().then((cfg) => salvarCompartilhado({ palavrasProtegidas: [...new Set([...cfg.palavrasProtegidas, msg.palavra.trim()])].slice(0, 200) }))
      .then(() => responder({ ok: true }), () => responder({ ok: false }));
    return true;
  }
  if (msg?.tipo === "modelos") { prepararIdioma().then(() => listarModelos(msg.provedor)).then((lista) => responder({ lista }), (e) => responder({ erro: e.message })); return true; }
  if (msg?.tipo === "sincronizar") { sincronizarSitesAutomaticos().then(() => responder({ ok: true }), (e) => responder({ erro: e.message })); return true; }
});
