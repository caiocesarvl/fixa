// Idiomas da Fixa.
// - Interface: português, inglês, espanhol, alemão ou francês. O texto em português é a chave;
//   EN guarda o inglês e textos.js guarda os outros três.
//   t("Salvo ✓") devolve "Saved ✓" quando a interface está em inglês. {x} é trocado pelo valor.
// - Tradução: "meu idioma" e "traduzir para" (o pedido à IA usa o nome do idioma em inglês).

import { TEXTOS } from "./textos.js";

export const IDIOMAS = {
  "pt-BR": ["Português (Brasil)", "Brazilian Portuguese", "PT"],
  "pt-PT": ["Português (Portugal)", "European Portuguese", "PT"],
  en: ["English", "English", "EN"],
  es: ["Español", "Spanish", "ES"],
  fr: ["Français", "French", "FR"],
  de: ["Deutsch", "German", "DE"],
  it: ["Italiano", "Italian", "IT"],
  nl: ["Nederlands", "Dutch", "NL"],
  pl: ["Polski", "Polish", "PL"],
  sv: ["Svenska", "Swedish", "SV"],
  tr: ["Türkçe", "Turkish", "TR"],
  ru: ["Русский", "Russian", "RU"],
  uk: ["Українська", "Ukrainian", "UK"],
  ar: ["العربية", "Arabic", "AR"],
  hi: ["हिन्दी", "Hindi", "HI"],
  ja: ["日本語", "Japanese", "JA"],
  ko: ["한국어", "Korean", "KO"],
  zh: ["中文（简体）", "Simplified Chinese", "ZH"],
};

// Idioma do navegador (ou do Node, nos testes).
function idiomaDoNavegador() {
  try { return globalThis.chrome?.i18n?.getUILanguage?.() || globalThis.navigator?.language || "en"; } catch { return "en"; }
}
// Código da lista acima mais perto do idioma do navegador.
export function idiomaDoSistema(lang = idiomaDoNavegador()) {
  const l = String(lang).replace("_", "-");
  if (/^pt-PT/i.test(l)) return "pt-PT";
  if (/^pt/i.test(l)) return "pt-BR";
  const base = l.slice(0, 2).toLowerCase();
  return IDIOMAS[base] ? base : "en";
}
// Meu idioma e o idioma para onde traduzir, com os padrões quando estão vazios.
export function idiomasDeTraducao({ meuIdioma = "", traduzirPara = "" } = {}) {
  const meu = IDIOMAS[meuIdioma] ? meuIdioma : idiomaDoSistema();
  let para = IDIOMAS[traduzirPara] ? traduzirPara : meu === "en" ? "es" : "en";
  if (para === meu) para = meu === "en" ? "es" : "en";
  return { meu, para };
}
export const nomeIngles = (c) => (IDIOMAS[c] || IDIOMAS.en)[1];
export const sigla = (c) => (IDIOMAS[c] || IDIOMAS.en)[2];

// ---------- interface ----------
let IDIOMA = "pt"; // até alguém chamar definirIdioma (os testes rodam em português)
export const idiomaAtual = () => IDIOMA;
export const INTERFACES = ["pt", "en", "es", "de", "fr"];
// pref: "auto" (o do navegador) ou um dos códigos acima
export function idiomaDe(pref) {
  if (INTERFACES.includes(pref)) return pref;
  const base = String(idiomaDoNavegador()).slice(0, 2).toLowerCase();
  return INTERFACES.includes(base) ? base : "en";
}
export function definirIdioma(i) { IDIOMA = INTERFACES.includes(i) ? i : "pt"; return IDIOMA; }

// Tradução de um texto, ou undefined quando não há.
function traducao(pt) {
  if (IDIOMA === "pt" || !Object.hasOwn(EN, pt)) return undefined;
  return IDIOMA === "en" ? EN[pt] : TEXTOS[pt]?.[["es", "de", "fr"].indexOf(IDIOMA)] ?? EN[pt];
}

export function t(pt, vars) {
  let s = traducao(pt) ?? pt;
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return s;
}

// Traduz os textos fixos de uma página (texto, placeholder, title, aria-label).
export function traduzirPagina(raiz = document.body) {
  document.documentElement.lang = IDIOMA === "pt" ? "pt-BR" : IDIOMA;
  if (IDIOMA === "pt") return;
  document.title = t(document.title);
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const bruto = n.textContent, limpo = bruto.trim();
    const novo = limpo && traducao(limpo);
    if (novo) n.textContent = bruto.replace(limpo, () => novo).replace(/\s+(?=,)/, "");
  }
  for (const el of raiz.querySelectorAll("[placeholder],[title],[aria-label]")) {
    for (const a of ["placeholder", "title", "aria-label"]) {
      const v = el.getAttribute(a);
      const novo = v && traducao(v);
      if (novo) el.setAttribute(a, novo);
    }
  }
}

const EN = {
  // ---- páginas: topo e abas ----
  "Fixa - opções": "Fixa - options",
  "Corrige e reescreve seus textos com a IA que você escolher. Tudo salva sozinho.": "Corrects and rewrites your texts with the AI you choose. Everything saves automatically.",
  "⚙️ Geral": "⚙️ General", "🌐 Sites": "🌐 Sites", "🛡️ Palavras": "🛡️ Words", "⌨️ Atalhos": "⌨️ Shortcuts", "🕘 Histórico": "🕘 History",
  // ---- resumo ----
  "Correções hoje": "Corrections today", "Automáticas": "Automatic", "Zera à meia-noite": "Resets at midnight",
  "Automáticas no Chrome": "Automatic in Chrome", "Manuais no Chrome (atalho ou botão direito)": "Manual in Chrome (shortcut or right-click)",
  "No Windows": "On Windows", "Correções automáticas no Chrome hoje": "Automatic corrections in Chrome today",
  "Windows: ponte não instalada": "Windows: bridge not installed", "sem limite": "no limit", "de {n}": "of {n}",
  "Modelo local": "Local model", "Faltam {n}": "{n} left", "Falta colar a chave": "Paste your key", "Falta configurar": "Not set up yet",
  // ---- IA que corrige ----
  "🤖 IA que corrige": "🤖 AI that corrects",
  "Escolha quem revisa seus textos. Eles vão direto deste Chrome para o provedor escolhido, sem passar por nenhum outro servidor.": "Choose who checks your texts. They go straight from this Chrome to the chosen provider, through no other server.",
  "Provedor": "Provider", "🔍 Procurar IA no seu computador": "🔍 Find AI on your computer", "Modelo": "Model",
  "Buscar modelos": "Find models", "Pergunta ao provedor quais modelos existem": "Asks the provider which models exist",
  "Endereço do servidor": "Server address", "Só mude se o programa estiver em outra porta ou computador.": "Only change it if the program runs on another port or computer.",
  "Chave da API": "API key", "(opcional)": "(optional)", "👁 Ver": "👁 Show", "🙈 Ocultar": "🙈 Hide", "Cole aqui": "Paste here",
  "Mostrar ou esconder a chave": "Show or hide the key", "Testar conexão": "Test connection",
  "Fica só neste Chrome, neste computador. Cada provedor guarda a sua.": "Stays only in this Chrome, on this computer. Each provider keeps its own.",
  "Limite de correções automáticas por dia": "Daily limit of automatic corrections",
  "Protege a cota grátis (Gemini) ou o seu gasto (provedores pagos).": "Protects the free quota (Gemini) or your spending (paid providers).",
  "Não vale para modelos locais (Ollama, LM Studio): lá não há cota nem custo.": "Doesn't apply to local models (Ollama, LM Studio): there's no quota or cost.",
  "nome do modelo": "model name", "ex.: gemma4:e4b": "e.g. gemma4:e4b",
  // provedores
  "Ollama (no seu computador)": "Ollama (on your computer)", "LM Studio (no seu computador)": "LM Studio (on your computer)",
  "Mistral (Europa)": "Mistral (Europe)", "Outro compatível com OpenAI": "Other OpenAI-compatible",
  "Tem faixa grátis: crie a chave em aistudio.google.com.\n⚠️ Atenção: na faixa grátis, o Google pode usar os textos para melhorar os modelos.":
    "Free tier available: create a key at aistudio.google.com.\n⚠️ Note: on the free tier, Google may use your texts to improve its models.",
  "Grátis e 100% local: o texto não sai do computador. Instale o Ollama (ollama.com) e baixe um modelo, ex.: ollama pull gemma4:e4b":
    "Free and 100% local: the text never leaves your computer. Install Ollama (ollama.com) and download a model, e.g.: ollama pull gemma4:e4b",
  "Grátis e 100% local. No LM Studio (lmstudio.ai), carregue um modelo e ligue o servidor local (aba Developer). Use \"Buscar modelos\" para preencher o nome.":
    "Free and 100% local. In LM Studio (lmstudio.ai), load a model and start the local server (Developer tab). Use \"Find models\" to fill in the name.",
  "Pago por uso (centavos por mês para corrigir textos). Pela API, a OpenAI não usa os textos para treinar. Chave em platform.openai.com.":
    "Pay per use (cents a month to correct texts). OpenAI doesn't train on API texts. Get a key at platform.openai.com.",
  "Empresa francesa, sujeita às leis de privacidade da Europa. Na API paga, não usa os textos para treinar. Chave em console.mistral.ai.":
    "French company, subject to European privacy law. On the paid API, it doesn't train on your texts. Get a key at console.mistral.ai.",
  "Pago por uso. O Haiku é o mais barato e rápido; Sonnet e Opus escrevem melhor e custam mais. A Anthropic não usa os textos da API para treinar. Chave em platform.claude.com.":
    "Pay per use. Haiku is the cheapest and fastest; Sonnet and Opus write better and cost more. Anthropic doesn't train on API texts. Get a key at platform.claude.com.",
  "Qualquer servidor que fale a API da OpenAI (/v1/chat/completions): um servidor próprio, vLLM, llama.cpp, Groq, OpenRouter… Informe o endereço terminado em /v1.":
    "Any server that speaks the OpenAI API (/v1/chat/completions): your own server, vLLM, llama.cpp, Groq, OpenRouter… Enter the address ending in /v1.",
  // mensagens da tela
  "Salvo ✓": "Saved ✓", "Chave salva ✓": "Key saved ✓", "Salvo ✓ (também no Windows)": "Saved ✓ (also on Windows)",
  "Agora quem corrige é: {n}": "Now correcting with: {n}", "Endereço do servidor inválido": "Invalid server address",
  "Sem a permissão, a extensão não consegue falar com esse servidor": "Without permission, the extension can't reach this server",
  "Perguntando ao provedor…": "Asking the provider…",
  "{n} modelos encontrados: clique no campo Modelo para escolher": "{n} models found: click the Model field to choose",
  "Nenhum modelo encontrado. No modo local, baixe um modelo primeiro.": "No models found. For local mode, download a model first.",
  "Testando…": "Testing…", "Erro: ": "Error: ", "Funcionou ✓ \"{a}\" → \"{b}\"": "It works ✓ \"{a}\" → \"{b}\"",
  "Eu vai na praia amanha, se nao chover.": "I goes to the beach tomorow if it dont rain.",
  "Sem a permissão, não dá para procurar no computador": "Without permission, I can't search this computer",
  "Procurando…": "Searching…",
  "Não achei o Ollama nem o LM Studio abertos. Abra um deles (com um modelo baixado) e tente de novo.": "Couldn't find Ollama or LM Studio running. Open one of them (with a model downloaded) and try again.",
  "Usar {m}": "Use {m}", "Agora quem corrige é {m}, no seu computador ✓": "Now correcting with {m}, on your computer ✓",
  // ---- idiomas ----
  "🌍 Idiomas": "🌍 Languages", "Idioma da Fixa": "Fixa's language", "Automático (do Chrome)": "Automatic (from Chrome)",
  "Meu idioma": "My language", "Traduzir para": "Translate to", "Idiomas salvos ✓": "Languages saved ✓",
  "Traduzir: o que estiver no seu idioma vai para o outro; o resto vem para o seu idioma. A correção sempre mantém o idioma do texto.":
    "Translate: text in your language goes to the other one; anything else comes to your language. Corrections always keep the text's language.",
  // ---- estilo e dicas ----
  "✍️ Seu jeito de escrever": "✍️ Your writing style",
  "A Fixa segue estas preferências em todas as correções. Escreva do seu jeito, em poucas linhas.": "Fixa follows these preferences in every correction. Write them your way, in a few lines.",
  "Ex.: uso \"você\", nunca \"tu\". Evito gerúndio. Prefiro frases curtas. Mantenha gírias e emojis.": "E.g.: I use British spelling. Short sentences. Keep slang and emojis.",
  "🔗 Igual no Windows (Fixa - configurar).": "🔗 Same on Windows (Fixa - configurar).",
  "Só neste Chrome: instale a Fixa no Windows para ficar igual nos dois.": "Only in this Chrome: install Fixa on Windows to keep both the same.",
  "💡 Dicas": "💡 Tips", "Na sugestão automática, clique em": "In the automatic suggestion, click", "Aplicar": "Apply",
  "para trocar o texto ou em": "to replace the text, or", "Ignorar": "Ignore",
  "No menu do Windows (Ctrl + Alt + J), aperte": "In the Windows menu (Ctrl + Alt + J), press", "a": "to",
  "para escolher sem usar o mouse.": "to choose without the mouse.",
  "Na faixa grátis, o Google pode usar os textos para melhorar os modelos. Não revise nada sigiloso.": "On the free tier, Google may use your texts to improve its models. Don't check anything confidential.",
  // ---- sites ----
  "✨ Correção automática": "✨ Automatic correction",
  "Nestes sites, pare de digitar por 2 segundos e aparece a sugestão. Para pausar num site, clique no ícone da Fixa na barra do Chrome.":
    "On these sites, stop typing for 2 seconds and a suggestion appears. To pause on a site, click the Fixa icon in the Chrome toolbar.",
  "Adicionar": "Add", "Adicionar site, ex.: outlook.live.com": "Add a site, e.g. outlook.live.com",
  "Sugestões: ver a lista": "Suggestions: see the list", "Pausados agora": "Paused now",
  "📧 E-mail": "📧 Email", "💬 Conversa": "💬 Chat", "🤖 Chats de IA": "🤖 AI chats", "📋 Trabalho e CRM": "📋 Work and CRM", "🌐 Redes sociais": "🌐 Social media",
  "Corrigir sozinho em {h}": "Correct automatically on {h}",
  "🎭 Tom por site": "🎭 Tone per site",
  "Nestes sites, a Fixa ajusta o tom sozinha. Nos outros, mantém o tom do seu texto. Não vale para \"Formal\" e \"Traduzir\", que já dizem o tom.":
    "On these sites, Fixa adjusts the tone by itself. Elsewhere, it keeps your text's tone. Doesn't apply to \"Formal\" and \"Translate\", which already set the tone.",
  "Site, ex.: mail.google.com": "Site, e.g. mail.google.com", "👔 Formal": "👔 Formal", "😊 Informal": "😊 Casual",
  "formal": "formal", "informal": "casual",
  "🔒 Sites bloqueados": "🔒 Blocked sites",
  "Aqui nada é enviado à IA, nem pelo atalho. Vale também para subdomínios:": "Nothing is sent to the AI here, not even with the shortcut. Subdomains count too:",
  "cobre": "covers",
  ". Textos em que a Fixa detecta CPF, SSN, número de cartão ou IBAN também são bloqueados.": ". Texts where Fixa detects an ID number (CPF, SSN), a card number or an IBAN are blocked too.",
  "Bloquear": "Block", "Bloquear site, ex.: meubanco.com.br": "Block a site, e.g. mybank.com", "Ver a lista": "See the list",
  "Restaurar a lista padrão": "Restore the default list",
  "Digite um endereço como outlook.live.com": "Type an address like outlook.live.com",
  "Digite um endereço como meubanco.com.br": "Type an address like mybank.com",
  "Digite um endereço como mail.google.com": "Type an address like mail.google.com",
  "{h} está na lista de bloqueados": "{h} is on the blocked list", "Esse site já está na lista": "This site is already on the list",
  "O Chrome não deu permissão para esse site": "Chrome didn't grant permission for this site",
  "{h} adicionado ✓": "{h} added ✓", "{h} removido": "{h} removed", "Esse site já está bloqueado": "This site is already blocked",
  "{h} bloqueado 🔒": "{h} blocked 🔒", "Lista padrão restaurada ✓": "Default list restored ✓",
  "{h} retomado ✓": "{h} resumed ✓", "{h} desbloqueado": "{h} unblocked",
  "Nenhum site.": "No sites.", "Remover": "Remove", "Retomar": "Resume", "Desbloquear": "Unblock", "Tirar": "Remove",
  // ---- palavras ----
  "🛡️ Palavras protegidas": "🛡️ Protected words",
  "Nomes de clientes, siglas e termos do trabalho que a IA nunca deve mudar, corrigir nem traduzir.": "Client names, acronyms and work terms the AI must never change, correct or translate.",
  "Ex.: HubSpot, MQL, Fulano Ltda. (separe por vírgula)": "E.g.: HubSpot, MQL, Acme Inc. (comma-separated)",
  "Nenhuma palavra ainda.": "No words yet.", "Digite uma palavra ou nome": "Type a word or name",
  "{n} palavras protegidas ✓": "{n} protected words ✓", "{p} protegida ✓": "{p} protected ✓", "{p} removida": "{p} removed",
  // ---- atalhos ----
  "⌨️ Atalhos de teclado": "⌨️ Keyboard shortcuts", "Selecione um texto (ou clique num campo) e use o atalho.": "Select some text (or click in a field) and use the shortcut.",
  "No Chrome: corrigir": "In Chrome: correct", "Funciona em qualquer site, menos nos bloqueados.": "Works on any site except blocked ones.",
  "Mudar": "Change", "No Chrome: botão direito": "In Chrome: right-click",
  "Selecione o texto › botão direito › Fixa › Corrigir, Formal, Mais curto, Mais simples ou Traduzir.": "Select the text › right-click › Fixa › Correct, Formal, Shorter, Simpler or Translate.",
  "No Windows: corrigir": "On Windows: correct", "No Windows: menu": "On Windows: menu",
  "Em qualquer programa: selecione o texto e aperte.": "In any program: select the text and press.",
  "Corrigir, formal, mais curto, mais simples ou traduzir.": "Correct, formal, shorter, simpler or translate.",
  "🖱️ Usar um botão do mouse (Logitech, Redragon)": "🖱️ Use a mouse button (Logitech, Redragon)",
  "No programa do mouse, ligue um botão a": "In the mouse software, map a button to", "(corrigir) ou": "(correct) or",
  "(menu). Funciona em qualquer programa.": "(menu). Works in any program.",
  "Botões › Atalho de teclado": "Buttons › Keyboard shortcut", "Atribuições › Teclas": "Assignments › Keys", "Combinação de teclas": "Key combination",
  "Abrir": "Open", "não instalado": "not installed", "Não consegui abrir o {p}.": "Couldn't open {p}.",
  "{p} aberto: em {onde}, aperte {k}.": "{p} opened: in {onde}, press {k}.",
  "sem atalho": "no shortcut", "Abre a janela Fixa - configurar": "Opens the Fixa - configurar window",
  "Instale a Fixa no Windows (instalar.ps1) para mudar por aqui": "Install Fixa on Windows (instalar.ps1) to change it from here",
  "Programa do Windows não encontrado. Mostrando o atalho padrão.": "Windows app not found. Showing the default shortcut.",
  "Não consegui abrir. Use Fixa - configurar no menu Iniciar.": "Couldn't open it. Use Fixa - configurar in the Start menu.",
  "Janela aberta no Windows: troque o atalho e clique em Salvar": "Window opened on Windows: change the shortcut and click Save",
  // ---- histórico ----
  "As últimas 10 correções feitas no Chrome, para recuperar o texto original. Ficam só neste Chrome, neste computador.":
    "The last 10 corrections made in Chrome, to get the original text back. Kept only in this Chrome, on this computer.",
  "Guardar as últimas correções": "Keep the latest corrections", "Apagar histórico": "Clear history",
  "Copiado ✓": "Copied ✓", "Copiar antes": "Copy before", "Copiar depois": "Copy after",
  "Nenhuma correção ainda.": "No corrections yet.", "Histórico desligado.": "History is off.",
  "Histórico ligado ✓": "History on ✓", "Histórico desligado e apagado": "History off and cleared", "Histórico apagado": "History cleared",
  // ---- modos ----
  "Corrigir": "Correct", "Formal": "Formal", "Mais curto": "Shorter", "Mais simples": "Simpler", "Traduzir": "Translate",
  "Traduzir ({a} ⇄ {b})": "Translate ({a} ⇄ {b})",
  // ---- popup ----
  "Abrir opções": "Open options", "Esta página": "This page", "A Fixa não funciona em páginas do Chrome.": "Fixa doesn't work on Chrome pages.",
  "Pausar aqui": "Pause here", "Retomar aqui": "Resume here", "✨ Corrigir sozinho aqui": "✨ Correct automatically here",
  "🔒 Bloqueado: aqui nada é enviado à IA.": "🔒 Blocked: nothing is sent to the AI here.",
  "⏸ Pausado: sem sugestões automáticas aqui.": "⏸ Paused: no automatic suggestions here.",
  "✅ Automático: sugere correções enquanto você digita.": "✅ Automatic: suggests corrections as you type.",
  "Manual: use o botão direito ou Ctrl+Shift+Espaço.": "Manual: right-click or press Ctrl+Shift+Space.",
  "Automáticas: sem limite (local)": "Automatic: no limit (local)", "Automáticas: {n} de {l}": "Automatic: {n} of {l}",
  // ---- avisos nas páginas ----
  "Fixa: erro": "Fixa: error", "Sugestão da Fixa": "Fixa suggestion", "Fechar": "Close", "✓ Correção aplicada": "✓ Correction applied",
  "Desfazer": "Undo", "Desativado neste site ({h}). Nada foi enviado.": "Turned off on this site ({h}). Nothing was sent.",
  "O texto parece ter {s}. Nada foi enviado.": "The text seems to contain {s}. Nothing was sent.",
  "CPF": "a CPF number", "número de cartão": "a card number", "IBAN": "an IBAN", "número de seguro social (SSN)": "a Social Security number",
  "Pausado neste site.": "Paused on this site.", "Limite diário de correções automáticas atingido.": "Daily limit of automatic corrections reached.",
  "selecione um texto ou clique num campo de texto.": "select some text or click in a text field.", "revisando…": "checking…",
  "a IA devolveu um texto vazio. Nada foi alterado.": "the AI returned empty text. Nothing was changed.", "nenhum erro encontrado.": "no errors found.",
  // ---- reserva, ofertas, palavra protegida, resumo semanal ----
  "Corrigido com {n} (reserva). Motivo: {m}": "Corrected with {n} (backup). Reason: {m}",
  "Você sempre usa \"Formal\" em {h}. Deixar este site sempre formal?": "You always use \"Formal\" on {h}. Make this site always formal?",
  "Sempre formal": "Always formal", "Sim, ligar": "Yes, turn on", "Agora não": "Not now",
  "Você já usou a Fixa 3 vezes em {h}. Quer que ela corrija sozinha aqui?": "You've used Fixa 3 times on {h}. Want it to correct automatically here?",
  "Clique na arara ✨ na barra do Chrome e em \"Corrigir sozinho aqui\".": "Click the macaw ✨ in the Chrome toolbar, then \"Correct automatically here\".",
  "Não": "No", "Proteger": "Protect", "Proteger \"{p}\" para a IA nunca mudar?": "Protect \"{p}\" so the AI never changes it?", "✓ \"{p}\" protegida": "✓ \"{p}\" protected",
  "🛟 Reserva no computador": "🛟 Backup on your computer",
  "Se a IA falhar (cota, internet ou servidor fora do ar), usa o Ollama ou o LM Studio, se estiverem abertos. Vale no Chrome e no Windows.":
    "If the AI fails (quota, internet or server down), uses Ollama or LM Studio if they're running. Works in Chrome and Windows.",
  "Reserva ligada ✓": "Backup on ✓", "Reserva desligada": "Backup off",
  "📊 Seus erros nesta semana": "📊 Your mistakes this week",
  "O que a Fixa mais corrigiu no Chrome e no Windows (só no modo Corrigir). Guarda só contagens, nunca o texto.": "What Fixa corrected most in Chrome and Windows (Correct mode only). Only counts are kept, never the text.",
  "Nenhuma correção nesta semana ainda.": "No corrections this week yet.", "Textos corrigidos: ": "Texts corrected: ", " (semana passada: {n})": " (last week: {n})",
  "Acentos": "Accents", "Vírgulas": "Commas", "Crase": "Crasis (à)", "Pontuação": "Punctuation", "Maiúsculas": "Capitalization", "Palavras e concordância": "Words and agreement",
  // ---- erros dos provedores ----
  "Falta a chave do {n} nas opções da extensão.": "The {n} key is missing in the extension options.",
  "Informe o endereço do servidor nas opções da extensão.": "Enter the server address in the extension options.",
  "Escolha o modelo do {n} nas opções (use \"Buscar modelos\").": "Choose the {n} model in the options (use \"Find models\").",
  "Endereço do servidor inválido. Confira nas opções.": "Invalid server address. Check the options.",
  "A extensão ainda não tem permissão para acessar {h}. Abra as opções e clique em \"Testar conexão\".": "The extension doesn't have permission to access {h} yet. Open the options and click \"Test connection\".",
  "Chave do {n} inválida. Confira nas opções.": "Invalid {n} key. Check the options.",
  "O {n} está demorando demais agora. Tente de novo em alguns minutos.": "{n} is taking too long right now. Try again in a few minutes.",
  "Modelo \"{m}\" não encontrado.": "Model \"{m}\" not found.",
  "Limite grátis do Gemini atingido. Tente mais tarde (renova todo dia).": "Gemini free limit reached. Try later (it resets daily).",
  "O {n} está sobrecarregado agora. Tente de novo em alguns minutos.": "{n} is overloaded right now. Try again in a few minutes.",
  "Erro do {n} ({c}): {d}": "{n} error ({c}): {d}", "O {n} não respondeu.": "{n} didn't respond.",
  "O {n} não revisou esse texto (bloqueado).": "{n} didn't check this text (blocked).", "O {n} não devolveu resposta.": "{n} returned no answer.",
  "Texto longo demais para revisar de uma vez.": "Text too long to check in one go.",
  "O {n} demorou demais. O modelo pode ser pesado para este computador: tente um menor.": "{n} took too long. The model may be too heavy for this computer: try a smaller one.",
  "O {n} está demorando demais agora.": "{n} is taking too long right now.",
  "O Ollama recusou a extensão. Feche o Ollama, defina a variável de ambiente OLLAMA_ORIGINS=chrome-extension://* e abra de novo.":
    "Ollama refused the extension. Close Ollama, set the environment variable OLLAMA_ORIGINS=chrome-extension://* and open it again.",
  "O {n} recusou o pedido (sem permissão). {d}": "{n} refused the request (no permission). {d}",
  "Modelo \"{m}\" não encontrado no {n}.": "Model \"{m}\" not found on {n}.", " Use \"Buscar modelos\" nas opções.": " Use \"Find models\" in the options.",
  "Limite do {n} atingido (ou falta crédito na conta). Tente mais tarde.": "{n} limit reached (or the account is out of credit). Try later.",
  "O {n} está com problema agora. {d}": "{n} is having trouble right now. {d}",
  "Essa chave do Claude não tem permissão para esse modelo.": "This Claude key doesn't have access to this model.",
  "O Claude está demorando demais agora. Tente de novo.": "Claude is taking too long right now. Try again.",
  "Sem conexão com a API do Claude.": "No connection to the Claude API.",
  "O Claude não revisou esse texto (recusado).": "Claude didn't check this text (refused).",
  "Cole a chave primeiro.": "Paste the key first.", "O {n} respondeu {c}.": "{n} answered {c}.", "Chave inválida.": "Invalid key.",
  "A chave salva tem caracteres inválidos. Cole de novo nas opções.": "The saved key has invalid characters. Paste it again in the options.",
  "Não encontrei o {n}. Ele está aberto?": "Couldn't find {n}. Is it running?", "Sem conexão com o {n} ({d}).": "No connection to {n} ({d}).",
  "Resposta inesperada do {n} (HTTP {c}).": "Unexpected answer from {n} (HTTP {c}).",
};
