// Testes rápidos da lógica (rodam no Node, sem gastar cota).
import { hostBloqueado, dadoSensivel, PADRAO, classificarMudancas, semanaDe, palavrasQueMudaram } from "./src/comum.js";

const b = PADRAO.sitesBloqueados;
const casos = [
  ["www.santander.com.br", true], ["internetbanking.caixa.gov.br", true], ["receita.fazenda.gov.br", true],
  ["vault.bitwarden.com", true], ["mail.proton.me", true], ["console.cloud.google.com", false], ["pernambucanas.com.br", false],
  ["mail.google.com", false], ["web.whatsapp.com", false], ["www.linkedin.com", false], ["docs.google.com", false],
  ["notgov.br.example.com", false], ["secure.chase.com", true], ["www.gov.uk", true], ["app.revolut.com", true], ["www.youtube.com", false],
];
let ok = true;
for (const [h, esp] of casos) { const r = hostBloqueado(h, b); if (r !== esp) ok = false; console.log(r === esp ? "ok " : "ERRO", h, "->", r); }
for (const [t, esp] of [["meu cpf é 123.456.789-09", "CPF"], ["cartão 4111 1111 1111 1111", "número de cartão"], ["pedido 1234567890123", null], ["texto normal", null],
  ["IBAN DE89 3704 0044 0532 0130 00", "IBAN"], ["GB82WEST12345698765432", "IBAN"], ["GB82WEST12345698765433", null],
  ["my SSN is 123-45-6789", "número de seguro social (SSN)"], ["call 555-12-3456x", "número de seguro social (SSN)"], ["2024-12-28", null], ["id 000-12-3456", null]]) {
  const r = dadoSensivel(t); if (r !== esp) ok = false; console.log(r === esp ? "ok " : "ERRO", t, "->", r);
}

// Resumo semanal: tipo de cada mudança
const igual = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
for (const [a, b, esp] of [
  ["Eu vou a praia amanha", "Eu vou à praia amanhã", { crase: 1, acentos: 1 }],
  ["oi tudo bem", "Oi, tudo bem?", { maiusculas: 1, virgula: 1, pontuacao: 1 }],
  ["nos vai sair", "nós vamos sair", { acentos: 1, palavras: 1 }],
]) { const r = classificarMudancas(a, b); if (!igual(r, esp)) ok = false; console.log(igual(r, esp) ? "ok " : "ERRO", a, "->", JSON.stringify(r)); }
const sem = semanaDe(new Date(2026, 11, 28)); if (sem !== "2026-W53") ok = false; console.log(sem === "2026-W53" ? "ok " : "ERRO", "semana de 28/12/2026 ->", sem);
for (const [a, b, esp] of [
  ["Falei com a Hubspot sobre o mql", "Falei com a HubSpot sobre o MQL", ["Hubspot"]],
  ["Eu vai. Ontem fui", "Eu vou. Ontem fui", []],
  ["reunião com Fulano amanha", "reunião com fulano amanhã", ["Fulano"]],
]) { const r = palavrasQueMudaram(a, b); const certo = JSON.stringify(r) === JSON.stringify(esp); if (!certo) ok = false; console.log(certo ? "ok " : "ERRO", "proteger?", a, "->", JSON.stringify(r)); }

// Manda o mesmo pedido da extensão com uma chave falsa: tem que voltar "chave inválida" (sem custo).
const url = `https://generativelanguage.googleapis.com/v1beta/models/${PADRAO.modelo}:generateContent`;
try {
  const resp = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": "chave-falsa-de-teste" },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: "s" }] }, contents: [{ role: "user", parts: [{ text: "teste" }] }] }),
  });
  const r = await resp.json();
  const msg = r?.error?.message || "";
  if (/API key not valid|API_KEY_INVALID/i.test(msg)) console.log(`ok  API do Gemini respondeu ${resp.status} "chave inválida" (o pedido chegou certo)`);
  else { console.log("ERRO resposta inesperada:", resp.status, msg); ok = false; }
} catch (e) { console.log("aviso: sem rede para a API do Gemini:", e.message); }
console.log(ok ? "\nTUDO OK" : "\nHOUVE FALHAS");
