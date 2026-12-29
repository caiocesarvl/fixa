// Regras compartilhadas entre o service worker, o script das páginas e a tela de opções.
import { t } from "./i18n.js";

export const PADRAO = {
  modelo: "gemini-flash-lite-latest",
  limiteDiario: 100,
  estilo: "",
  // Nomes e termos que a IA nunca deve mudar (clientes, siglas, jargão). Ficam iguais no Windows, pela ponte.
  palavrasProtegidas: [],
  // Tom de cada site. "formal" ou "informal"; site fora da lista mantém o tom do texto.
  tomPorSite: { "www.linkedin.com": "formal", "outlook.office.com": "formal", "outlook.live.com": "formal", "web.whatsapp.com": "informal" },
  // Últimas 10 correções, guardadas só neste Chrome.
  guardarHistorico: true,
  // Se a IA na nuvem falhar (cota, internet, servidor), tenta o Ollama ou o LM Studio do computador.
  reservaLocal: true,
  sitesAutomaticos: ["mail.google.com", "web.whatsapp.com", "www.linkedin.com"],
  // Aparecem como sugestão nas opções: só entram com um clique, porque o Chrome pede permissão para cada site.
  sugestoesAutomaticos: {
    "📧 E-mail": ["outlook.live.com", "outlook.office.com", "mail.yahoo.com", "mail.zoho.com", "calendar.google.com"],
    "💬 Conversa": ["teams.microsoft.com", "app.slack.com", "chat.google.com", "discord.com", "web.telegram.org", "www.messenger.com"],
    "🤖 Chats de IA": ["chatgpt.com", "gemini.google.com", "claude.ai", "chat.mistral.ai", "copilot.microsoft.com", "www.perplexity.ai", "chat.deepseek.com"],
    "📋 Trabalho e CRM": ["www.notion.so", "trello.com", "app.asana.com", "app.clickup.com", "app.hubspot.com", "app.pipedrive.com", "github.com"],
    "🌐 Redes sociais": ["x.com", "www.facebook.com", "www.instagram.com", "www.threads.net", "bsky.app", "www.reddit.com", "www.youtube.com"],
  },
  sitesBloqueados: [
    // bancos e investimentos
    "santander.com.br", "nubank.com.br", "btgpactual.com", "mercadopago.com.br", "mercadopago.com",
    "rico.com.vc", "portoseguro.com.br", "porto.vc", "zurichsantander.com.br", "itau.com.br",
    "bradesco.com.br", "caixa.gov.br", "bb.com.br", "bancointer.com.br", "inter.co", "c6bank.com.br",
    // governo e crédito
    "gov.br", "receita.fazenda.gov.br", "registrato.bcb.gov.br", "bcb.gov.br", "serasa.com.br",
    // senhas e contas
    "bitwarden.com", "vault.bitwarden.com", "proton.me", "myaccount.google.com", "accounts.google.com",
    "account.microsoft.com", "login.live.com",
    // saúde
    "unimed.coop.br", "sulamerica.com.br", "amil.com.br", "bradescosaude.com.br", "fleury.com.br", "dasa.com.br",
    ...NOVOS_BLOQUEIOS_V2(), ...NOVOS_BLOQUEIOS_V3(),
  ],
};

// Sites acrescentados depois da primeira lista. Quem já tinha a lista salva recebe só os novos, uma vez por versão.
export const VERSAO_BLOQUEIOS = 3;
export function novosBloqueiosDesde(versao) {
  return [...(versao < 2 ? NOVOS_BLOQUEIOS_V2() : []), ...(versao < 3 ? NOVOS_BLOQUEIOS_V3() : [])];
}
// Versão 3: bancos, governos, saúde e contas de fora do Brasil.
export function NOVOS_BLOQUEIOS_V3() {
  return [
    // bancos e cartões (EUA, Canadá, Europa, Austrália)
    "chase.com", "bankofamerica.com", "wellsfargo.com", "citi.com", "capitalone.com", "usbank.com", "pnc.com", "truist.com",
    "americanexpress.com", "discover.com", "ally.com", "sofi.com", "chime.com", "venmo.com", "cash.app", "zellepay.com",
    "rbcroyalbank.com", "td.com", "scotiabank.com", "bmo.com", "cibc.com",
    "hsbc.com", "hsbc.co.uk", "barclays.co.uk", "lloydsbank.com", "natwest.com", "santander.co.uk", "monzo.com", "starlingbank.com",
    "revolut.com", "n26.com", "bunq.com", "ing.com", "ing.nl", "abnamro.nl", "rabobank.nl", "deutsche-bank.de", "commerzbank.de",
    "sparkasse.de", "dkb.de", "bnpparibas.com", "mabanque.bnpparibas", "credit-agricole.fr", "societegenerale.fr", "labanquepostale.fr",
    "bbva.com", "bbva.es", "santander.es", "caixabank.es", "bancosabadell.com", "intesasanpaolo.com", "unicredit.it", "millenniumbcp.pt",
    "cgd.pt", "ubs.com", "commbank.com.au", "westpac.com.au", "anz.com", "nab.com.au", "bancomer.com", "bancolombia.com",
    // investimentos e cripto
    "schwab.com", "fidelity.com", "vanguard.com", "robinhood.com", "etrade.com", "interactivebrokers.com", "kraken.com",
    "crypto.com", "bitstamp.net", "okx.com", "bybit.com", "trading212.com", "degiro.com", "etoro.com",
    // governo e impostos
    "irs.gov", "ssa.gov", "login.gov", "id.me", "usa.gov", "gov.uk", "canada.ca", "impots.gouv.fr", "elster.de",
    "agenciatributaria.gob.es", "agenziaentrate.gov.it", "portaldasfinancas.gov.pt", "mygov.au", "sat.gob.mx",
    // saúde
    "mychart.org", "kaiserpermanente.org", "unitedhealthcare.com", "aetna.com", "cigna.com", "anthem.com", "nhs.uk", "ameli.fr",
    // senhas e contas
    "okta.com", "auth0.com", "authy.com", "keepass.info", "roboform.com",
  ];
}
export function NOVOS_BLOQUEIOS_V2() {
  return [
    // bancos, carteiras e cartões
    "picpay.com", "pagbank.com.br", "pagseguro.uol.com.br", "sicredi.com.br", "sicoob.com.br", "neon.com.br",
    "original.com.br", "safra.com.br", "bancopan.com.br", "bv.com.br", "banrisul.com.br", "brb.com.br",
    "agibank.com.br", "willbank.com.br", "daycoval.com.br", "sofisa.com.br", "next.me", "paypal.com",
    "recargapay.com.br", "credicard.com.br", "itaucard.com.br",
    // investimentos e cripto
    "xpi.com.br", "clear.com.br", "genialinvestimentos.com.br", "warren.com.br", "orama.com.br", "avenue.us",
    "nomad.global", "wise.com", "binance.com", "mercadobitcoin.com.br", "foxbit.com.br", "coinbase.com",
    // justiça e crédito
    "jus.br", "boavistaservicos.com.br", "consumidorpositivo.com.br", "spcbrasil.org.br", "quod.com.br",
    // senhas e contas
    "1password.com", "lastpass.com", "dashlane.com", "nordpass.com", "keepersecurity.com",
    "appleid.apple.com", "account.apple.com", "account.samsung.com",
    // saúde
    "hapvida.com.br", "gndi.com.br", "notredameintermedica.com.br", "preventsenior.com.br", "einstein.br",
    "hospitalsiriolibanes.org.br", "hermespardini.com.br", "lavoisier.com.br", "delboniauriemma.com.br",
    "drogasil.com.br", "drogaraia.com.br",
    // seguros
    "bradescoseguros.com.br", "allianz.com.br", "mapfre.com.br", "tokiomarine.com.br", "hdi.com.br",
    "youse.com.br", "azulseguros.com.br",
  ];
}

export function hostBloqueado(host, lista) {
  host = (host || "").toLowerCase();
  return lista.some((d) => {
    d = d.trim().toLowerCase();
    return d && (host === d || host.endsWith("." + d));
  });
}

export function dadoSensivel(texto) {
  if (/(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/.test(texto)) return "CPF";
  for (const m of texto.matchAll(/(?<!\d)(?:\d[ -]?){13,19}(?!\d)/g)) {
    const d = m[0].replace(/\D/g, "");
    if (d.length < 13 || d.length > 19) continue;
    let soma = 0, dobra = false;
    for (let i = d.length - 1; i >= 0; i--) {
      let n = +d[i];
      if (dobra) { n *= 2; if (n > 9) n -= 9; }
      soma += n; dobra = !dobra;
    }
    if (soma % 10 === 0) return "número de cartão";
  }
  // IBAN (contas na Europa e em outros 80 países): confere o dígito (resto 97).
  for (const m of texto.matchAll(/\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]){11,30}\b/g)) {
    const s = m[0].replace(/ /g, "");
    if (s.length < 15 || s.length > 34) continue;
    const num = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (l) => l.charCodeAt(0) - 55);
    let resto = 0;
    for (const d of num) resto = (resto * 10 + +d) % 97;
    if (resto === 1) return "IBAN";
  }
  // Social Security Number dos EUA (só no formato com traços: 123-45-6789).
  if (/(?<![\d-])(?!000|666|9\d\d)\d{3}-(?!00)\d{2}-(?!0000)\d{4}(?![\d-])/.test(texto)) return "número de seguro social (SSN)";
  return null;
}

// ---------- provedores de IA ----------
// tipo: qual "idioma" de API ele fala. local: roda no próprio computador (o texto não sai da máquina).
export const PROVEDORES = {
  gemini: {
    nome: "Gemini (Google)", tipo: "gemini", exigeChave: true,
    endereco: "https://generativelanguage.googleapis.com", modelo: "gemini-flash-lite-latest",
    sugestoes: ["gemini-flash-lite-latest", "gemini-3.5-flash-lite", "gemini-flash-latest"],
    ajuda: "Tem faixa grátis: crie a chave em aistudio.google.com.\n⚠️ Atenção: na faixa grátis, o Google pode usar os textos para melhorar os modelos.",
  },
  ollama: {
    nome: "Ollama (no seu computador)", tipo: "openai", local: true, exigeChave: false,
    endereco: "http://localhost:11434/v1", modelo: "gemma4:e4b",
    sugestoes: ["gemma4:e4b", "gemma4:e2b"],
    ajuda: "Grátis e 100% local: o texto não sai do computador. Instale o Ollama (ollama.com) e baixe um modelo, ex.: ollama pull gemma4:e4b",
  },
  lmstudio: {
    nome: "LM Studio (no seu computador)", tipo: "openai", local: true, exigeChave: false,
    endereco: "http://localhost:1234/v1", modelo: "",
    sugestoes: [],
    ajuda: "Grátis e 100% local. No LM Studio (lmstudio.ai), carregue um modelo e ligue o servidor local (aba Developer). Use \"Buscar modelos\" para preencher o nome.",
  },
  openai: {
    nome: "OpenAI", tipo: "openai", exigeChave: true,
    endereco: "https://api.openai.com/v1", modelo: "gpt-5-mini",
    sugestoes: ["gpt-5-mini", "gpt-5-nano", "gpt-5"],
    ajuda: "Pago por uso (centavos por mês para corrigir textos). Pela API, a OpenAI não usa os textos para treinar. Chave em platform.openai.com.",
  },
  mistral: {
    nome: "Mistral (Europa)", tipo: "openai", exigeChave: true,
    endereco: "https://api.mistral.ai/v1", modelo: "mistral-small-latest",
    sugestoes: ["mistral-small-latest", "mistral-medium-latest", "mistral-large-latest"],
    ajuda: "Empresa francesa, sujeita às leis de privacidade da Europa. Na API paga, não usa os textos para treinar. Chave em console.mistral.ai.",
  },
  anthropic: {
    nome: "Claude (Anthropic)", tipo: "anthropic", exigeChave: true,
    endereco: "https://api.anthropic.com", modelo: "claude-haiku-5-5",
    sugestoes: ["claude-haiku-5-5", "claude-sonnet-5-6", "claude-opus-5-6"],
    ajuda: "Pago por uso. O Haiku é o mais barato e rápido; Sonnet e Opus escrevem melhor e custam mais. A Anthropic não usa os textos da API para treinar. Chave em platform.claude.com.",
  },
  compat: {
    nome: "Outro compatível com OpenAI", tipo: "openai", exigeChave: false, chaveOpcional: true,
    endereco: "", modelo: "",
    sugestoes: [],
    ajuda: "Qualquer servidor que fale a API da OpenAI (/v1/chat/completions): um servidor próprio, vLLM, llama.cpp, Groq, OpenRouter… Informe o endereço terminado em /v1.",
  },
};
const chaveDe = (id) => (id === "gemini" ? "chave" : `chave_${id}`); // Gemini usa "chave" (versões antigas)

export async function lerConfig() {
  const c = await chrome.storage.local.get(["modelo", "limiteDiario", "sitesAutomaticos", "sitesBloqueados", "estilo", "provedor", "provedores",
    "palavrasProtegidas", "tomPorSite", "guardarHistorico", "compartilhadoEm", "idiomaInterface", "meuIdioma", "traduzirPara", "reservaLocal"]);
  // idiomaInterface: "auto", "pt", "en", "es", "de" ou "fr". meuIdioma e traduzirPara vazios = padrão pelo idioma do sistema.
  return { ...PADRAO, provedor: "gemini", provedores: {}, compartilhadoEm: 0, idiomaInterface: "auto", meuIdioma: "", traduzirPara: "", ...c };
}

// Tom do site: procura o endereço exato e depois os domínios acima (mail.empresa.com -> empresa.com).
export function tomDoSite(host, tomPorSite) {
  const partes = (host || "").split(".");
  for (let i = 0; i < partes.length - 1; i++) { const h = partes.slice(i).join("."); if (tomPorSite[h]) return tomPorSite[h]; }
  return "";
}

// ---------- histórico local (últimas 10) ----------
export async function lerHistorico() {
  const { historico = [] } = await chrome.storage.local.get("historico");
  return historico;
}
export async function guardarNoHistorico(item) {
  const cfg = await lerConfig();
  if (!cfg.guardarHistorico) return;
  const historico = [{ ...item, quando: Date.now() }, ...(await lerHistorico())].slice(0, 10);
  await chrome.storage.local.set({ historico });
}

// Palavras do original que sumiram e parecem nome ou sigla (HubSpot, MQL, Fulano no meio da frase, R2D2).
export function palavrasQueMudaram(a, b) {
  const re = /[\p{L}\p{N}]+(?:[.&-][\p{L}\p{N}]+)*/gu;
  const depois = new Set(b.match(re) || []);
  const achadas = [];
  for (const m of a.matchAll(re)) {
    const w = m[0];
    if (w.length < 2 || depois.has(w) || achadas.includes(w)) continue;
    const inicioDeFrase = /(^|[.!?]\s*|\n\s*)$/.test(a.slice(0, m.index));
    if (/\p{Lu}/u.test(w.slice(1)) || /\p{N}/u.test(w) || (/^\p{Lu}/u.test(w) && !inicioDeFrase)) achadas.push(w);
  }
  return achadas;
}

// ---------- resumo semanal: que tipo de erro você mais corrige (só contagens, nunca o texto) ----------
const TOKENS = /[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu;
const semAcento = (s) => s.normalize("NFD").replace(/\p{M}/gu, "");
const ehPont = (s) => !/[\p{L}\p{N}]/u.test(s);
export function classificarMudancas(a, b) {
  const x = a.match(TOKENS) || [], y = b.match(TOKENS) || [];
  const tipos = {};
  const soma = (k) => (tipos[k] = (tipos[k] || 0) + 1);
  if (x.length * y.length > 250000) return tipos;
  const L = Array.from({ length: x.length + 1 }, () => new Uint16Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--)
    L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  let i = 0, j = 0, saiu = [], entrou = [];
  const fechar = () => {
    const n = Math.min(saiu.length, entrou.length);
    for (let k = 0; k < n; k++) {
      const s = saiu[k], e = entrou[k];
      if (ehPont(s) && ehPont(e)) soma(s === "," || e === "," ? "virgula" : "pontuacao");
      else if (s.toLowerCase() === e.toLowerCase()) soma("maiusculas");
      else if (semAcento(s).toLowerCase() === semAcento(e).toLowerCase()) soma(/^(as?)$/.test(semAcento(s).toLowerCase()) && /à/i.test(s + e) ? "crase" : "acentos");
      else soma("palavras");
    }
    for (const s of [...saiu.slice(n), ...entrou.slice(n)]) soma(ehPont(s) ? (s === "," ? "virgula" : "pontuacao") : "palavras");
    saiu = []; entrou = [];
  };
  while (i < x.length || j < y.length) {
    if (i < x.length && j < y.length && x[i] === y[j]) { fechar(); i++; j++; }
    else if (j >= y.length || (i < x.length && L[i + 1][j] >= L[i][j + 1])) saiu.push(x[i++]);
    else entrou.push(y[j++]);
  }
  fechar();
  return tipos;
}
// Semana no formato 2026-W52 (segunda a domingo).
export function semanaDe(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dia = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dia);
  const ini = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - ini) / 864e5 + 1) / 7)).padStart(2, "0")}`;
}
export async function registrarEstatistica(original, novo) {
  const cfg = await lerConfig();
  if (!cfg.guardarHistorico) return;
  const semana = semanaDe();
  let { estatisticas: e } = await chrome.storage.local.get("estatisticas");
  if (!e || e.semana !== semana) e = { semana, total: 0, tipos: {}, anterior: e ? { semana: e.semana, total: e.total, tipos: e.tipos } : null };
  e.total++;
  for (const [k, n] of Object.entries(classificarMudancas(original, novo))) e.tipos[k] = (e.tipos[k] || 0) + n;
  await chrome.storage.local.set({ estatisticas: e });
}

// Soma a semana do Chrome com a do Windows (pela ponte). Devolve { total, tipos, anterior } desta semana.
export function somarSemanas(chromeE, winE, semana = semanaDe()) {
  const r = { total: 0, tipos: {}, anterior: null };
  for (const e of [chromeE, winE]) {
    if (!e?.semana) continue;
    const atual = e.semana === semana, antes = atual ? e.anterior?.total ?? e.anterior : e.total;
    if (typeof antes === "number") r.anterior = (r.anterior || 0) + antes;
    if (!atual) continue;
    r.total += e.total || 0;
    for (const [k, n] of Object.entries(e.tipos || {})) r.tipos[k] = (r.tipos[k] || 0) + n;
  }
  return r;
}

// ---------- estilo, palavras protegidas e idiomas iguais no Chrome e no Windows ----------
const compartilhado = (c) => ({ estilo: c.estilo || "", protegidas: c.palavrasProtegidas, idiomaInterface: c.idiomaInterface || "auto",
  meuIdioma: c.meuIdioma || "", traduzirPara: c.traduzirPara || "", reservaLocal: c.reservaLocal !== false });
// Quem mudou por último vence: os dois lados guardam a hora da última mudança (compartilhadoEm).
export async function sincronizarComWindows() {
  const w = await falarComWindows("config");
  if (!w) return false;
  const c = await lerConfig();
  if ((w.em || 0) > (c.compartilhadoEm || 0)) {
    const mudar = { estilo: w.estilo || "", palavrasProtegidas: w.protegidas || [], compartilhadoEm: w.em };
    for (const k of ["idiomaInterface", "meuIdioma", "traduzirPara"]) if (typeof w[k] === "string") mudar[k] = w[k];
    if (typeof w.reservaLocal === "boolean") mudar.reservaLocal = w.reservaLocal;
    await chrome.storage.local.set(mudar);
  } else if ((c.compartilhadoEm || 0) > (w.em || 0)) {
    await falarComWindows("salvarConfig", { ...compartilhado(c), em: c.compartilhadoEm });
  }
  return true;
}
// Salva no Chrome e manda para o Windows (se a ponte estiver instalada).
export async function salvarCompartilhado(parcial) {
  const em = Date.now();
  await chrome.storage.local.set({ ...parcial, compartilhadoEm: em });
  const c = await lerConfig();
  return falarComWindows("salvarConfig", { ...compartilhado(c), em });
}

// Tudo o que é preciso para chamar o provedor escolhido (ou outro, se id for passado).
export async function lerProvedor(id) {
  const cfg = await lerConfig();
  id = id || cfg.provedor;
  const base = PROVEDORES[id] || PROVEDORES.gemini;
  const salvo = cfg.provedores[id] || {};
  const chave = (await chrome.storage.local.get(chaveDe(id)))[chaveDe(id)] || "";
  const modelo = id === "gemini" ? salvo.modelo || cfg.modelo || base.modelo : salvo.modelo || base.modelo;
  return { id, ...base, nome: t(base.nome), ajuda: t(base.ajuda), modelo, endereco: (salvo.endereco || base.endereco).replace(/\/+$/, ""), chave };
}

export async function salvarProvedor(id, { modelo, endereco, chave } = {}) {
  const cfg = await lerConfig();
  const provedores = { ...cfg.provedores, [id]: { ...(cfg.provedores[id] || {}) } };
  if (modelo !== undefined) provedores[id].modelo = modelo.trim();
  if (endereco !== undefined) provedores[id].endereco = endereco.trim();
  const mudar = { provedores };
  if (id === "gemini" && modelo !== undefined) mudar.modelo = modelo.trim();
  if (chave !== undefined) mudar[chaveDe(id)] = chave.trim();
  await chrome.storage.local.set(mudar);
}

// Padrão de endereço que a extensão precisa ter permissão para acessar.
export function origemDe(endereco) {
  try { const u = new URL(endereco); return `${u.protocol}//${u.hostname}/*`; } catch { return null; }
}

// Uso do dia: n = correções automáticas (contam no limite), manual = botão direito/atalho.
export function hojeLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export async function lerUso() {
  const { uso } = await chrome.storage.local.get("uso");
  const hoje = hojeLocal();
  return uso && uso.dia === hoje ? { dia: hoje, n: uso.n || 0, manual: uso.manual || 0 } : { dia: hoje, n: 0, manual: 0 };
}
export async function contarUso(tipo = "n") {
  const u = await lerUso();
  u[tipo]++;
  await chrome.storage.local.set({ uso: u });
  return u[tipo];
}

// Correções feitas hoje pelo programa do Windows, lidas pela ponte (native messaging).
// Devolve null se a ponte não estiver instalada.
export function falarComWindows(pedir, extra = {}) {
  return new Promise((ok) => {
    try {
      chrome.runtime.sendNativeMessage("br.revisor.uso", { ...extra, pedir }, (r) => ok(chrome.runtime.lastError || !r ? null : r));
    } catch { ok(null); }
  });
}
// Dados do Windows: { windows: correções de hoje, atalhos: { corrigir, menu } }, ou null sem a ponte.
export async function lerWindows() {
  const r = await falarComWindows("uso");
  if (!r) return null;
  return { windows: r.dia === hojeLocal() ? r.windows || 0 : 0, atalhos: r.atalhos || null };
}
export async function lerUsoWindows() {
  const r = await lerWindows();
  return r ? r.windows : null;
}

// Texto do resumo: "12 correções hoje" + de onde vieram.
export function resumoUso(uso, win) {
  const total = uso.n + uso.manual + (win || 0);
  const partes = [`Chrome automáticas ${uso.n}`, `Chrome manuais ${uso.manual}`, win === null ? "Windows: ponte não instalada" : `Windows ${win}`];
  return { total, detalhe: partes.join(" · ") };
}
