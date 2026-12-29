// Testa o ia.js com chrome e fetch falsos: confere o pedido que vai para cada provedor.
const mem = { provedor: "ollama", provedores: {} };
const pedidos = [];
globalThis.chrome = { storage: { local: { get: async (k) => { const o = {}; for (const x of [].concat(k)) if (x in mem) o[x] = mem[x]; return o; }, set: async (o) => Object.assign(mem, o) } },
  permissions: { contains: async () => true } };
globalThis.fetch = async (url, op) => { pedidos.push({ url, op }); const b = JSON.parse(op.body || "{}");
  const corpo = url.includes("anthropic") ? { id: "m", type: "message", role: "assistant", model: b.model, content: [{ type: "text", text: "OK claude" }], stop_reason: "end_turn", usage: { input_tokens: 1, output_tokens: 1 } }
    : { choices: [{ finish_reason: "stop", message: { content: "<think>hmm</think>Eu vou à praia." } }] };
  return new Response(JSON.stringify(corpo), { status: 200, headers: { "content-type": "application/json" } }); };
const { revisar } = await import("./src/ia.js");
const { salvarProvedor } = await import("./src/comum.js");
let ok = true; const conf = (c, m) => { console.log((c ? "ok  " : "ERRO ") + m); if (!c) ok = false; };

console.log(await revisar("Eu vai na praia", "corrigir", "uso você"));
conf(pedidos[0].url === "http://localhost:11434/v1/chat/completions", "Ollama: endereço " + pedidos[0].url);
conf(!pedidos[0].op.headers.Authorization, "Ollama: sem chave");

mem.provedor = "openai"; await salvarProvedor("openai", { chave: "sk-teste" });
await revisar("x", "formal", "");
const po = pedidos.at(-1); conf(po.url === "https://api.openai.com/v1/chat/completions" && po.op.headers.Authorization === "Bearer sk-teste" && JSON.parse(po.op.body).model === "gpt-5-mini", "OpenAI: endereço, chave e modelo");

mem.provedor = "anthropic"; await salvarProvedor("anthropic", { chave: "sk-ant-teste" });
const rc = await revisar("x", "corrigir", ""); const pa = pedidos.at(-1); const ba = JSON.parse(pa.op.body);
conf(rc === "OK claude", "Claude: resposta lida");
conf(String(pa.url).startsWith("https://api.anthropic.com/v1/messages") && ba.model === "claude-haiku-5-5" && ba.output_config?.effort === "low" && !ba.fallbacks, "Claude Haiku: pedido " + pa.url);
await salvarProvedor("anthropic", { modelo: "claude-sonnet-5-6" }); await revisar("x", "corrigir", "");
const bs = JSON.parse(pedidos.at(-1).op.body); const hb = new Headers(pedidos.at(-1).op.headers).get("anthropic-beta") || ""; conf(bs.fallbacks === "default" && hb.includes("server-side-fallback-2026-07-01"), "Claude Sonnet: com plano B (fallbacks, " + hb + ")");

// pedido novo: tom do site, palavras protegidas e tradução
const { montarPedido } = await import("./src/ia.js");
const { tomDoSite } = await import("./src/comum.js");
const pp = montarPedido("oi", "corrigir", { estilo: "frases curtas", protegidas: ["HubSpot", " MQL "], tom: "formal" });
conf(/formal and professional/.test(pp) && /HubSpot, MQL/.test(pp) && /frases curtas/.test(pp) && pp.endsWith("<texto>\noi\n</texto>"), "Pedido: tom, protegidas e estilo");
conf(!/On this site/.test(montarPedido("oi", "formal", { tom: "informal" })), "Pedido: Formal ignora o tom do site");
conf(/Translate/.test(montarPedido("oi", "traduzir", {})), "Pedido: traduzir");
const ptr = montarPedido("oi", "traduzir", { meuIdioma: "pt-BR", traduzirPara: "es" });
conf(/If it is in Brazilian Portuguese, translate it into Spanish; .* into Brazilian Portuguese/.test(ptr), "Traduzir: par escolhido (PT ⇄ ES)");
const plc = montarPedido("oi", "corrigir", { local: true }), plt = montarPedido("oi", "traduzir", { meuIdioma: "pt-BR", traduzirPara: "en", local: true });
conf(/Do not translate/.test(plc) && !/assume/.test(plc) && /written in Brazilian Portuguese becomes English/.test(plt) && !/\{(meu|para)\}/.test(plt), "Pedido para modelo local");
conf(/assume German/.test(montarPedido("oi", "corrigir", { meuIdioma: "de" })), "Texto curto: assume o meu idioma");
const i18n = await import("./src/i18n.js");
conf(i18n.idiomasDeTraducao({ meuIdioma: "en" }).para === "es" && i18n.idiomasDeTraducao({ meuIdioma: "pt-BR", traduzirPara: "pt-BR" }).para === "en", "Idiomas: padrões e par repetido");
conf(i18n.idiomaDoSistema("pt-PT") === "pt-PT" && i18n.idiomaDoSistema("pt-BR") === "pt-BR" && i18n.idiomaDoSistema("fr-CA") === "fr" && i18n.idiomaDoSistema("xx") === "en", "Idioma do sistema");
for (const [l, certo] of [["es", "x.com añadido ✓"], ["de", "x.com hinzugefügt ✓"], ["fr", "x.com ajouté ✓"]]) { i18n.definirIdioma(l); conf(i18n.t("{h} adicionado ✓", { h: "x.com" }) === certo && i18n.idiomaDe(l) === l, "Interface em " + l); }
i18n.definirIdioma("en"); conf(i18n.t("{h} adicionado ✓", { h: "x.com" }) === "x.com added ✓" && i18n.t("texto sem tradução") === "texto sem tradução", "Interface em inglês");
i18n.definirIdioma("pt");
conf(tomDoSite("mail.empresa.com.br", { "empresa.com.br": "formal" }) === "formal" && tomDoSite("x.com", { "web.whatsapp.com": "informal" }) === "", "Tom por site: domínio e subdomínio");
mem.provedor = "ollama"; await revisar("x", "corrigir", { protegidas: ["Revisor"], tom: "informal" });
conf(/Revisor/.test(JSON.parse(pedidos.at(-1).op.body).messages[1].content), "Pedido real leva as palavras protegidas");

mem.provedor = "mistral"; try { await revisar("x", "corrigir", ""); conf(false, "Mistral sem chave deveria falhar"); } catch (e) { conf(/Falta a chave/.test(e.message), "Mistral sem chave: " + e.message); }
console.log(ok ? "PROVEDORES OK" : "FALHOU");


