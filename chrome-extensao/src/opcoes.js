import { PADRAO, PROVEDORES, lerConfig, lerProvedor, salvarProvedor, origemDe, hostBloqueado, lerUso, lerWindows, falarComWindows, resumoUso,
  lerHistorico, salvarCompartilhado, sincronizarComWindows, somarSemanas } from "./comum.js";
import { t, definirIdioma, idiomaDe, idiomaAtual, traduzirPagina, IDIOMAS, idiomasDeTraducao } from "./i18n.js";

const $ = (id) => document.getElementById(id);
const limpar = (s) => s.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^\*\./, "");
const valido = (h) => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h);
let cfg;

let tempoToast;
function toast(t, erro = false) {
  const el = $("toast");
  el.textContent = t; el.className = "mostrar" + (erro ? " erro" : "");
  clearTimeout(tempoToast); tempoToast = setTimeout(() => (el.className = ""), erro ? 3500 : 1600);
}

async function salvar(parcial, msg = t("Salvo ✓")) {
  await chrome.storage.local.set(parcial);
  cfg = await lerConfig();
  if (msg) toast(msg);
}
const sincronizar = () => chrome.runtime.sendMessage({ tipo: "sincronizar" }).catch(() => {});

function chips(el, lista, classe, aoRemover, rotuloRemover = t("Remover"), vazio = t("Nenhum site.")) {
  el.textContent = "";
  if (!lista.length) { const v = document.createElement("span"); v.className = "vazio"; v.textContent = vazio; el.append(v); return; }
  for (const h of lista) {
    const c = document.createElement("span"); c.className = "chip " + classe; c.textContent = h;
    const x = document.createElement("button"); x.textContent = "×"; x.title = `${rotuloRemover} ${h}`; x.onclick = () => aoRemover(h);
    c.append(x); el.append(c);
  }
}

async function desenhar() {
  cfg = await lerConfig();
  const { sitesPausados = [] } = await chrome.storage.local.get("sitesPausados");
  await desenharProvedor();
  if (document.activeElement !== $("limite")) $("limite").value = cfg.limiteDiario;
  if (document.activeElement !== $("estilo")) $("estilo").value = cfg.estilo || "";
  desenharIdiomas();
  $("reservaLocal").checked = cfg.reservaLocal && (await chrome.permissions.contains({ origins: ["http://localhost/*"] }));

  chips($("chipsAuto"), cfg.sitesAutomaticos, "", removerAuto);
  $("sugestoesAuto").textContent = "";
  let algum = false;
  for (const [grupo, sites] of Object.entries(PADRAO.sugestoesAutomaticos)) {
    const sug = sites.filter((h) => !cfg.sitesAutomaticos.includes(h) && !hostBloqueado(h, cfg.sitesBloqueados));
    if (!sug.length) continue;
    algum = true;
    const linha = document.createElement("div"); linha.className = "grupoSug";
    const nome = document.createElement("span"); nome.className = "nomeGrupo"; nome.textContent = t(grupo);
    const lista = document.createElement("div"); lista.className = "sugestoes";
    for (const h of sug) {
      const b = document.createElement("button"); b.textContent = "+ " + h; b.title = t("Corrigir sozinho em {h}", { h });
      b.onclick = () => adicionarAuto(h);
      lista.append(b);
    }
    linha.append(nome, lista); $("sugestoesAuto").append(linha);
  }
  $("blocoSugestoes").hidden = !algum;
  $("blocoPausados").hidden = !sitesPausados.length;
  chips($("chipsPausados"), sitesPausados, "pausa", async (h) => {
    await salvar({ sitesPausados: sitesPausados.filter((x) => x !== h) }, t("{h} retomado ✓", { h })); desenhar();
  }, t("Retomar"));
  chips($("chipsBloq"), cfg.sitesBloqueados, "bloq", async (h) => {
    await salvar({ sitesBloqueados: cfg.sitesBloqueados.filter((x) => x !== h) }, t("{h} desbloqueado", { h })); await sincronizar(); desenhar();
  }, t("Desbloquear"));
  $("contaBloq").textContent = cfg.sitesBloqueados.length;

  chips($("chipsProt"), cfg.palavrasProtegidas, "", async (p) => {
    await salvarCompartilhado({ palavrasProtegidas: cfg.palavrasProtegidas.filter((x) => x !== p) }); toast(t("{p} removida", { p })); desenhar();
  }, t("Remover"), t("Nenhuma palavra ainda."));
  $("contaProt").textContent = cfg.palavrasProtegidas.length;
  desenharTons();
  await desenharHistorico();
  await desenharSemana();

  await mostrarUso();
  const cmd = (await chrome.commands.getAll()).find((c) => c.name === "corrigir-campo");
  $("kbdChrome").textContent = cmd?.shortcut ? cmd.shortcut.replace(/\+/g, " + ") : t("sem atalho");
}

async function mostrarUso() {
  const [uso, dadosWin] = await Promise.all([lerUso(), lerWindows()]);
  const win = dadosWin ? dadosWin.windows : null;
  const r = resumoUso(uso, win);
  mostrarAtalhosWindows(dadosWin);
  $("numTotal").textContent = r.total;
  const fatia = (v) => (r.total ? (v / r.total) * 100 : 0) + "%";
  $("pAuto").style.width = fatia(uso.n); $("pManual").style.width = fatia(uso.manual); $("pWin").style.width = fatia(win || 0);
  $("lAuto").textContent = uso.n; $("lManual").textContent = uso.manual; $("lWin").textContent = win === null ? "–" : win;
  $("spanWin").className = win === null ? "fora" : "";
  $("spanWin").title = win === null ? t("Windows: ponte não instalada") : t("No Windows");
  const lim = cfg.limiteDiario;
  const { local } = await lerProvedor();
  const pct = local ? 0 : lim ? Math.min(100, Math.round((uso.n / lim) * 100)) : 100;
  $("numAuto").textContent = uso.n;
  $("deLimite").textContent = local ? t("sem limite") : t("de {n}", { n: lim });
  $("barra").style.width = pct + "%";
  $("barra").style.background = pct >= 90 ? "var(--amarelo)" : "var(--acento)";
  $("restante").textContent = local ? t("Modelo local") : t("Faltam {n}", { n: Math.max(0, lim - uso.n) });
  $("limite").disabled = local;
  $("ajudaLimite").textContent = local
    ? t("Não vale para modelos locais (Ollama, LM Studio): lá não há cota nem custo.")
    : t("Protege a cota grátis (Gemini) ou o seu gasto (provedores pagos).");
}

// Escreve o texto e transforma os endereços dos provedores em links (sem innerHTML).
const SITES = /(aistudio\.google\.com|ollama\.com|lmstudio\.ai|platform\.openai\.com|console\.mistral\.ai|platform\.claude\.com)/;
function comLinks(el, texto) {
  el.textContent = "";
  texto.split(SITES).forEach((parte, i) => {
    if (i % 2 === 0) return el.append(parte);
    const a = document.createElement("a");
    a.href = "https://" + parte; a.target = "_blank"; a.rel = "noopener"; a.textContent = parte;
    el.append(a);
  });
}

// ---------- provedor, modelo e chave ----------

async function desenharProvedor() {
  const p = await lerProvedor();
  $("provedor").value = p.id;
  const foco = document.activeElement;
  if (foco !== $("modelo")) $("modelo").value = p.modelo;
  if (foco !== $("chave")) $("chave").value = p.chave;
  if (foco !== $("endereco")) $("endereco").value = p.endereco;
  $("endereco").placeholder = PROVEDORES[p.id].endereco || "http://192.168.0.10:8000/v1";
  $("modelo").placeholder = p.local ? t("ex.: gemma4:e4b") : t("nome do modelo");
  const lista = $("listaModelos");
  if (!lista.dataset.de || lista.dataset.de !== p.id) { lista.dataset.de = p.id; lista.textContent = ""; for (const m of p.sugestoes) lista.append(new Option(m)); }
  $("blocoChave").hidden = !p.exigeChave && !p.chaveOpcional;
  $("chaveOpcional").hidden = !p.chaveOpcional;
  $("blocoEndereco").hidden = !(p.local || p.id === "compat");
  // "Testar conexão" fica ao lado da chave; sem campo de chave, vai para o lado do endereço.
  const linhaTeste = $("blocoChave").hidden ? $("linhaEndereco") : $("linhaChave");
  if ($("testar").parentElement !== linhaTeste) linhaTeste.append($("testar"));
  const ajuda = $("ajudaProvedor");
  comLinks(ajuda, (p.local ? "🏠 " : "☁️ ") + p.ajuda);
  ajuda.className = "ajuda" + (p.local ? " local" : "");
  // resumo no topo
  const pronto = p.modelo && (!p.exigeChave || p.chave) && p.endereco;
  $("rotProvedor").textContent = p.nome;
  const pil = $("pilulaChave");
  pil.textContent = pronto ? (p.local ? "Local · " : "") + p.modelo : p.exigeChave && !p.chave ? t("Falta colar a chave") : t("Falta configurar");
  pil.className = "pilula " + (pronto ? "ok" : "aviso");
}

// Pede ao Chrome permissão para acessar o servidor do provedor. Tem de rodar dentro de um clique.
async function permitir() {
  const p = await lerProvedor();
  const origem = origemDe(p.endereco);
  if (!origem) { toast(t("Endereço do servidor inválido"), true); return false; }
  if (origem.startsWith("https://generativelanguage.googleapis.com")) return true;
  if (await chrome.permissions.contains({ origins: [origem] })) return true;
  const ok = await chrome.permissions.request({ origins: [origem] });
  if (!ok) toast(t("Sem a permissão, a extensão não consegue falar com esse servidor"), true);
  return ok;
}

$("provedor").onchange = async () => {
  await salvar({ provedor: $("provedor").value }, t("Agora quem corrige é: {n}", { n: t(PROVEDORES[$("provedor").value].nome) }));
  $("resultadoTeste").textContent = "";
  await desenharProvedor();
  await mostrarUso();
  buscarModelosSemClique();
};
// Já com permissão (ou no Gemini), preenche a lista de modelos sozinho, sem avisos.
async function buscarModelosSemClique() {
  const p = await lerProvedor();
  if ((p.exigeChave && !p.chave) || !(await temPermissao(p))) return;
  const r = await chrome.runtime.sendMessage({ tipo: "modelos", provedor: p.id }).catch(() => null);
  if (!r?.lista?.length || $("provedor").value !== p.id) return;
  const lista = $("listaModelos"); lista.textContent = ""; lista.dataset.de = p.id;
  for (const m of r.lista) lista.append(new Option(m));
}
async function temPermissao(p) {
  const origem = origemDe(p.endereco);
  if (!origem) return false;
  return origem.startsWith("https://generativelanguage.googleapis.com") || chrome.permissions.contains({ origins: [origem] });
}
$("modelo").addEventListener("change", async () => { await salvarProvedor($("provedor").value, { modelo: $("modelo").value }); toast(t("Salvo ✓")); desenharProvedor(); });
// Colou a chave: salva e já testa (sem precisar clicar em "Testar conexão").
$("chave").addEventListener("change", async () => {
  await salvarProvedor($("provedor").value, { chave: $("chave").value }); toast(t("Chave salva ✓")); await desenharProvedor();
  if ($("chave").value.trim()) testarConexao(false);
});
$("endereco").addEventListener("change", async () => { await salvarProvedor($("provedor").value, { endereco: $("endereco").value }); toast(t("Salvo ✓")); desenharProvedor(); });
$("verChave").onclick = () => {
  const c = $("chave"), ver = c.type === "password";
  c.type = ver ? "text" : "password";
  $("verChave").textContent = ver ? t("🙈 Ocultar") : t("👁 Ver");
};
$("estilo").addEventListener("change", async () => {
  const r = await salvarCompartilhado({ estilo: $("estilo").value.trim() });
  cfg = await lerConfig(); toast(r ? t("Salvo ✓ (também no Windows)") : t("Salvo ✓")); mostrarSinc(!!r);
});
$("limite").addEventListener("change", () => salvar({ limiteDiario: Math.max(0, parseInt($("limite").value, 10) || PADRAO.limiteDiario) }).then(desenhar));

$("buscarModelos").onclick = async () => {
  const id = $("provedor").value;
  await salvarProvedor(id, { chave: $("chave").value, endereco: $("endereco").value });
  if (!(await permitir())) return;
  toast(t("Perguntando ao provedor…"));
  const r = await chrome.runtime.sendMessage({ tipo: "modelos", provedor: id });
  if (r?.erro) return toast(r.erro, true);
  const lista = $("listaModelos"); lista.textContent = ""; lista.dataset.de = id;
  for (const m of r.lista) lista.append(new Option(m));
  toast(r.lista.length ? t("{n} modelos encontrados: clique no campo Modelo para escolher", { n: r.lista.length }) : t("Nenhum modelo encontrado. No modo local, baixe um modelo primeiro."), !r.lista.length);
  $("modelo").focus();
};

$("testar").onclick = () => testarConexao(true);
// pedirPermissao: só dentro de um clique (o Chrome exige). Fora do clique, testa só se já tiver permissão.
async function testarConexao(pedirPermissao) {
  const r = $("resultadoTeste");
  const id = $("provedor").value;
  await salvarProvedor(id, { chave: $("chave").value, modelo: $("modelo").value, endereco: $("endereco").value });
  if (pedirPermissao ? !(await permitir()) : !(await temPermissao(await lerProvedor()))) return;
  r.textContent = t("Testando…"); r.style.color = "";
  const resp = await chrome.runtime.sendMessage({ tipo: "testar" });
  if (resp?.erro) { r.textContent = t("Erro: ") + resp.erro; r.style.color = "var(--erro)"; }
  else { r.textContent = t("Funcionou ✓ \"{a}\" → \"{b}\"", { a: t("Eu vai na praia amanha, se nao chover."), b: resp?.texto }); r.style.color = "var(--ok)"; buscarModelosSemClique(); }
  desenhar();
}
// ---------- sites automáticos ----------
function adicionarAuto(sugerido) {
  const h = typeof sugerido === "string" ? sugerido : limpar($("novoAuto").value);
  if (!valido(h)) return toast(t("Digite um endereço como outlook.live.com"), true);
  if (hostBloqueado(h, cfg.sitesBloqueados)) return toast(t("{h} está na lista de bloqueados", { h }), true);
  if (cfg.sitesAutomaticos.includes(h)) return toast(t("Esse site já está na lista"), true);
  // Precisa ser chamado direto no clique: o Chrome mostra a janela de permissão.
  chrome.permissions.request({ origins: [`https://${h}/*`] }).then(async (ok) => {
    if (!ok) return toast(t("O Chrome não deu permissão para esse site"), true);
    await salvar({ sitesAutomaticos: [...cfg.sitesAutomaticos, h] }, t("{h} adicionado ✓", { h }));
    await sincronizar(); if (typeof sugerido !== "string") $("novoAuto").value = ""; desenhar();
  });
}
async function removerAuto(h) {
  await chrome.permissions.remove({ origins: [`https://${h}/*`] }).catch(() => {});
  await salvar({ sitesAutomaticos: cfg.sitesAutomaticos.filter((x) => x !== h) }, t("{h} removido", { h }));
  await sincronizar(); desenhar();
}
$("addAuto").onclick = () => adicionarAuto();
$("novoAuto").addEventListener("keydown", (e) => { if (e.key === "Enter") adicionarAuto(); });

// ---------- sites bloqueados ----------
async function bloquear() {
  const h = limpar($("novoBloq").value);
  if (!valido(h)) return toast(t("Digite um endereço como meubanco.com.br"), true);
  if (cfg.sitesBloqueados.includes(h)) return toast(t("Esse site já está bloqueado"), true);
  const auto = cfg.sitesAutomaticos.filter((s) => !hostBloqueado(s, [h]));
  for (const s of cfg.sitesAutomaticos) if (!auto.includes(s)) await chrome.permissions.remove({ origins: [`https://${s}/*`] }).catch(() => {});
  await salvar({ sitesBloqueados: [...cfg.sitesBloqueados, h], sitesAutomaticos: auto }, t("{h} bloqueado 🔒", { h }));
  await sincronizar(); $("novoBloq").value = ""; desenhar();
}
$("addBloq").onclick = bloquear;
$("novoBloq").addEventListener("keydown", (e) => { if (e.key === "Enter") bloquear(); });
$("restaurarBloq").onclick = async () => {
  const lista = [...new Set([...PADRAO.sitesBloqueados, ...cfg.sitesBloqueados])];
  await salvar({ sitesBloqueados: lista }, t("Lista padrão restaurada ✓")); await sincronizar(); desenhar();
};

// ---------- atalhos ----------
$("mudarChrome").onclick = () => chrome.tabs.create({ url: "chrome://extensions/shortcuts" });

// Os atalhos do Windows vêm do programa do Windows, pela ponte. Sem a ponte, mostra o padrão.
function mostrarAtalhosWindows(dados) {
  const a = dados?.atalhos;
  if (a?.corrigir) $("kbdWinCorrigir").textContent = $("mouseCorrigir").textContent = a.corrigir;
  if (a?.menu) $("kbdWinMenu").textContent = $("mouseMenu").textContent = a.menu;
  $("mudarWindows").disabled = !dados;
  $("mudarWindows").title = dados ? t("Abre a janela Fixa - configurar") : t("Instale a Fixa no Windows (instalar.ps1) para mudar por aqui");
  $("infoWindows").textContent = dados ? t("Em qualquer programa: selecione o texto e aperte.") : t("Programa do Windows não encontrado. Mostrando o atalho padrão.");
}
$("mudarWindows").onclick = async () => {
  const r = await falarComWindows("configurar");
  if (!r) return toast(t("Não consegui abrir. Use Fixa - configurar no menu Iniciar."), true);
  toast(t("Janela aberta no Windows: troque o atalho e clique em Salvar"));
};

// ---------- abas (menu de cima) ----------
function abrirAba(nome) {
  if (!document.querySelector(`section[data-aba="${nome}"]`)) nome = "geral";
  for (const s of document.querySelectorAll("section[data-aba]")) s.hidden = s.dataset.aba !== nome;
  for (const b of document.querySelectorAll("nav.abas button")) b.setAttribute("aria-selected", b.dataset.aba === nome);
  history.replaceState(null, "", "#" + nome);
}
for (const b of document.querySelectorAll("nav.abas button")) b.onclick = () => { abrirAba(b.dataset.aba); scrollTo({ top: 0 }); };

// ---------- Chrome + Windows juntos (estilo e palavras protegidas) ----------
function mostrarSinc(ok) {
  const s = ok ? t("🔗 Igual no Windows (Fixa - configurar).") : t("Só neste Chrome: instale a Fixa no Windows para ficar igual nos dois.");
  for (const id of ["sincEstilo", "sincProt", "sincIdiomas"]) $(id).textContent = s;
}

// ---------- palavras protegidas ----------
async function adicionarProtegidas() {
  const novas = $("novaProt").value.split(/[,;\n]/).map((x) => x.trim()).filter((x) => x && x.length <= 60);
  if (!novas.length) return toast(t("Digite uma palavra ou nome"), true);
  const lista = [...new Set([...cfg.palavrasProtegidas, ...novas])].slice(0, 200);
  const r = await salvarCompartilhado({ palavrasProtegidas: lista });
  $("novaProt").value = ""; toast(novas.length > 1 ? t("{n} palavras protegidas ✓", { n: novas.length }) : t("{p} protegida ✓", { p: novas[0] })); mostrarSinc(!!r); desenhar();
}
$("addProt").onclick = adicionarProtegidas;
$("novaProt").addEventListener("keydown", (e) => { if (e.key === "Enter") adicionarProtegidas(); });

// ---------- tom por site ----------
function desenharTons() {
  const el = $("listaTons"); el.textContent = "";
  const sites = Object.keys(cfg.tomPorSite).sort();
  if (!sites.length) { const v = document.createElement("span"); v.className = "vazio"; v.textContent = t("Nenhum site."); el.append(v); return; }
  for (const h of sites) {
    const linha = document.createElement("div"); linha.className = "tom";
    const nome = document.createElement("b"); nome.textContent = h;
    const sel = document.createElement("select");
    sel.append(new Option(t("👔 Formal"), "formal"), new Option(t("😊 Informal"), "informal")); sel.value = cfg.tomPorSite[h];
    sel.onchange = () => salvar({ tomPorSite: { ...cfg.tomPorSite, [h]: sel.value } }, `${h}: ${t(sel.value)} ✓`);
    const x = document.createElement("button"); x.textContent = "×"; x.title = `${t("Tirar")} ${h}`;
    x.onclick = async () => { const novo = { ...cfg.tomPorSite }; delete novo[h]; await salvar({ tomPorSite: novo }, t("{h} removido", { h })); desenharTons(); };
    linha.append(nome, sel, x); el.append(linha);
  }
}
async function adicionarTom() {
  const h = limpar($("novoTomSite").value);
  if (!valido(h)) return toast(t("Digite um endereço como mail.google.com"), true);
  await salvar({ tomPorSite: { ...cfg.tomPorSite, [h]: $("novoTom").value } }, `${h}: ${t($("novoTom").value)} ✓`);
  $("novoTomSite").value = ""; desenharTons();
}
$("addTom").onclick = adicionarTom;
$("novoTomSite").addEventListener("keydown", (e) => { if (e.key === "Enter") adicionarTom(); });

// ---------- reserva local ----------
$("reservaLocal").onchange = async () => {
  const liga = $("reservaLocal").checked;
  // A permissão para falar com o computador (localhost) tem de ser pedida direto no clique.
  if (liga && !(await chrome.permissions.request({ origins: ["http://localhost/*"] }))) {
    $("reservaLocal").checked = false;
    return toast(t("Sem a permissão, não dá para procurar no computador"), true);
  }
  await salvarCompartilhado({ reservaLocal: liga });
  cfg = await lerConfig();
  toast(liga ? t("Reserva ligada ✓") : t("Reserva desligada"));
};

// ---------- resumo semanal ----------
const NOMES_TIPO = { acentos: "Acentos", virgula: "Vírgulas", crase: "Crase", pontuacao: "Pontuação", maiusculas: "Maiúsculas", palavras: "Palavras e concordância" };
async function desenharSemana() {
  const [{ estatisticas: e }, win] = await Promise.all([chrome.storage.local.get("estatisticas"), cfg.guardarHistorico ? falarComWindows("semana") : null]);
  const atual = somarSemanas(e, win), el = $("semana"); el.textContent = "";
  if (!atual.total) {
    const v = document.createElement("p"); v.className = "vazio";
    v.textContent = cfg.guardarHistorico ? t("Nenhuma correção nesta semana ainda.") : t("Histórico desligado.");
    return el.append(v);
  }
  const anterior = atual.anterior;
  const r = document.createElement("p"); r.className = "resumoSemana";
  r.append(t("Textos corrigidos: "), Object.assign(document.createElement("b"), { textContent: atual.total }),
    anterior != null ? t(" (semana passada: {n})", { n: anterior }) : "");
  const grade = document.createElement("div"); grade.className = "semana";
  const lista = Object.entries(atual.tipos).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...lista.map((x) => x[1]));
  for (const [k, n] of lista) {
    const nome = document.createElement("span"); nome.textContent = t(NOMES_TIPO[k] || k);
    const trilho = document.createElement("div"); trilho.className = "trilho";
    const barra = document.createElement("div"); barra.style.width = (n / max) * 100 + "%"; trilho.append(barra);
    const num = document.createElement("b"); num.textContent = n;
    grade.append(nome, trilho, num);
  }
  el.append(r, grade);
}

// ---------- histórico ----------
const NOMES_MODO = { corrigir: "Corrigir", formal: "Formal", curto: "Mais curto", simples: "Mais simples", traduzir: "Traduzir" }; // passam por t()
async function desenharHistorico() {
  $("guardarHistorico").checked = cfg.guardarHistorico;
  const lista = await lerHistorico(), el = $("listaHistorico"); el.textContent = "";
  if (!lista.length) { const v = document.createElement("p"); v.className = "vazio"; v.textContent = cfg.guardarHistorico ? t("Nenhuma correção ainda.") : t("Histórico desligado."); el.append(v); return; }
  for (const h of lista) {
    const item = document.createElement("div"); item.className = "hist";
    const cab = document.createElement("div"); cab.className = "cab";
    const site = document.createElement("b"); site.textContent = h.site || "—";
    const info = document.createElement("span");
    info.textContent = `· ${t(NOMES_MODO[h.modo] || h.modo)} · ${new Date(h.quando).toLocaleString(idiomaAtual() === "pt" ? "pt-BR" : undefined, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}`;
    const espaco = document.createElement("span"); espaco.className = "espaco";
    const copiar = (rot, txt) => { const b = document.createElement("button"); b.textContent = rot; b.onclick = async () => { await navigator.clipboard.writeText(txt); toast(t("Copiado ✓")); }; return b; };
    cab.append(site, info, espaco, copiar(t("Copiar antes"), h.original), copiar(t("Copiar depois"), h.novo));
    const antes = document.createElement("p"); antes.className = "antes"; antes.textContent = h.original;
    const depois = document.createElement("p"); depois.textContent = h.novo;
    item.append(cab, antes, depois); el.append(item);
  }
}
$("guardarHistorico").onchange = async () => {
  const liga = $("guardarHistorico").checked;
  await falarComWindows("semana", { contar: liga });
  await salvar(liga ? { guardarHistorico: true } : { guardarHistorico: false, historico: [], estatisticas: null }, liga ? t("Histórico ligado ✓") : t("Histórico desligado e apagado"));
  desenharHistorico();
};
$("apagarHistorico").onclick = async () => { await falarComWindows("semana", { contar: cfg.guardarHistorico }); await salvar({ historico: [], estatisticas: null }, t("Histórico apagado")); desenharHistorico(); desenharSemana(); };

// ---------- procurar IA no computador (Ollama e LM Studio) ----------
$("detectar").onclick = async () => {
  // A permissão tem de ser pedida direto no clique.
  const ok = await chrome.permissions.request({ origins: ["http://localhost/*"] });
  if (!ok) return toast(t("Sem a permissão, não dá para procurar no computador"), true);
  const r = $("resultadoTeste"); r.style.color = ""; r.textContent = t("Procurando…");
  const achados = [];
  for (const id of ["ollama", "lmstudio"]) {
    const resp = await chrome.runtime.sendMessage({ tipo: "modelos", provedor: id });
    if (resp?.lista?.length) achados.push({ id, lista: resp.lista });
  }
  r.textContent = "";
  if (!achados.length) { r.textContent = t("Não achei o Ollama nem o LM Studio abertos. Abra um deles (com um modelo baixado) e tente de novo."); r.style.color = "var(--suave)"; return; }
  for (const a of achados) {
    const linha = document.createElement("div"); linha.className = "achado";
    const rot = document.createElement("span"); rot.textContent = `🏠 ${t(PROVEDORES[a.id].nome)}:`;
    linha.append(rot);
    for (const m of a.lista.slice(0, 6)) {
      const b = document.createElement("button"); b.textContent = t("Usar {m}", { m });
      b.onclick = async () => {
        await salvarProvedor(a.id, { modelo: m });
        await salvar({ provedor: a.id }, t("Agora quem corrige é {m}, no seu computador ✓", { m }));
        r.textContent = ""; desenhar();
      };
      linha.append(b);
    }
    r.append(linha);
  }
};

chrome.storage.onChanged.addListener((m) => { if (m.uso || m.sitesPausados || m.historico || m.estatisticas || m.palavrasProtegidas || m.tomPorSite || m.sitesAutomaticos) desenhar(); });
setInterval(() => { if (!document.hidden) mostrarUso(); }, 15000); // o Windows não avisa o Chrome; confere de tempos em tempos
// volta da tela de atalhos (ou da janela do Windows) já atualizado
window.addEventListener("focus", async () => { mostrarSinc(await sincronizarComWindows()); desenhar(); });
// ---------- programa do mouse (pela ponte do Windows) ----------
// Mostra "Abrir" só nos programas instalados e já deixa a seção aberta se achar algum.
async function desenharMouse() {
  const m = await falarComWindows("mouse");
  if (!m) return; // sem a ponte: ficam só as dicas
  let algum = false;
  for (const linha of document.querySelectorAll(".prog")) {
    const tem = !!m[linha.dataset.prog];
    algum ||= tem;
    linha.classList.toggle("fora", !tem);
    linha.querySelector("button").hidden = !tem;
    linha.querySelector("small").hidden = tem;
  }
  if (algum) document.querySelector("details.mouse").open = true;
}
for (const linha of document.querySelectorAll(".prog")) {
  linha.querySelector("button").onclick = async () => {
    const nome = linha.querySelector("b").textContent, onde = linha.querySelector(".onde").textContent;
    const r = await falarComWindows("abrirMouse", { programa: linha.dataset.prog });
    if (!r?.ok) return toast(t("Não consegui abrir o {p}.", { p: nome }), true);
    toast(t("{p} aberto: em {onde}, aperte {k}.", { p: nome, onde, k: $("mouseCorrigir").textContent }));
  };
}

// ---------- idiomas ----------
function desenharIdiomas() {
  const { meu, para } = idiomasDeTraducao(cfg);
  for (const id of ["meuIdioma", "traduzirPara"]) {
    const s = $(id);
    if (!s.options.length) for (const [c, [nativo]] of Object.entries(IDIOMAS)) s.add(new Option(nativo, c));
  }
  $("idiomaInterface").value = cfg.idiomaInterface || "auto";
  $("meuIdioma").value = meu; $("traduzirPara").value = para;
}
async function salvarIdiomas() {
  const antes = idiomaAtual();
  const r = await salvarCompartilhado({ idiomaInterface: $("idiomaInterface").value, meuIdioma: $("meuIdioma").value, traduzirPara: $("traduzirPara").value });
  cfg = await lerConfig();
  if (idiomaDe(cfg.idiomaInterface) !== antes) return location.reload(); // troca a página inteira de idioma
  toast(t("Idiomas salvos ✓")); mostrarSinc(!!r); desenharIdiomas();
}
for (const id of ["idiomaInterface", "meuIdioma", "traduzirPara"]) $(id).onchange = salvarIdiomas;

// ---------- início: idioma da tela primeiro ----------
async function iniciar() {
  cfg = await lerConfig();
  definirIdioma(idiomaDe(cfg.idiomaInterface));
  traduzirPagina();
  for (const [id, p] of Object.entries(PROVEDORES)) $("provedor").add(new Option(t(p.nome), id));
  abrirAba(location.hash.slice(1));
  await desenhar();
  desenharMouse();
  buscarModelosSemClique();
  const ok = await sincronizarComWindows();
  mostrarSinc(ok); if (ok) desenhar();
}
iniciar();
