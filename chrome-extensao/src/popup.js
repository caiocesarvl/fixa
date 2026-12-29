import { lerConfig, lerProvedor, hostBloqueado, lerUso, lerUsoWindows, resumoUso } from "./comum.js";
import { t, definirIdioma, idiomaDe, traduzirPagina } from "./i18n.js";

const $ = (id) => document.getElementById(id);

async function mostrar() {
  const [aba] = await chrome.tabs.query({ active: true, currentWindow: true });
  let host = "";
  try { const u = new URL(aba?.url || ""); if (u.protocol === "https:" || u.protocol === "http:") host = u.hostname; } catch {}
  const cfg = await lerConfig();
  definirIdioma(idiomaDe(cfg.idiomaInterface)); traduzirPagina();
  const { sitesPausados = [] } = await chrome.storage.local.get("sitesPausados");
  const btn = $("pausar");

  $("host").textContent = host || t("Esta página");
  if (!host) {
    $("estado").textContent = t("A Fixa não funciona em páginas do Chrome.");
    btn.textContent = t("Pausar aqui"); btn.disabled = true;
  } else if (hostBloqueado(host, cfg.sitesBloqueados)) {
    $("estado").textContent = t("🔒 Bloqueado: aqui nada é enviado à IA.");
    btn.textContent = t("Pausar aqui"); btn.disabled = true;
  } else {
    const automatico = cfg.sitesAutomaticos.includes(host);
    const pausado = sitesPausados.includes(host);
    $("estado").textContent = pausado
      ? t("⏸ Pausado: sem sugestões automáticas aqui.")
      : automatico ? t("✅ Automático: sugere correções enquanto você digita.")
      : t("Manual: use o botão direito ou Ctrl+Shift+Espaço.");
    const https = (aba?.url || "").startsWith("https://");
    btn.textContent = pausado ? t("Retomar aqui") : automatico ? t("Pausar aqui") : t("✨ Corrigir sozinho aqui");
    btn.disabled = !automatico && !pausado && !https;
    btn.onclick = async () => {
      if (!automatico && !pausado) return ligarAutomatico(aba, host);
      const lista = pausado ? sitesPausados.filter((h) => h !== host) : [...sitesPausados, host];
      await chrome.storage.local.set({ sitesPausados: lista });
      mostrar();
    };
  }

  const [uso, win] = await Promise.all([lerUso(), lerUsoWindows()]);
  const r = resumoUso(uso, win);
  $("total").textContent = r.total;
  $("detalhe").textContent = `✨ ${uso.n} · 🖱️ ${uso.manual} · Windows ${win === null ? "–" : win}`;
  const { local } = await lerProvedor();
  const pct = local ? 0 : cfg.limiteDiario ? Math.min(100, Math.round((uso.n / cfg.limiteDiario) * 100)) : 100;
  $("barra").style.width = pct + "%";
  $("barra").style.background = pct >= 90 ? "#ffc400" : "#2463d6";
  $("auto").textContent = local ? t("Automáticas: sem limite (local)") : t("Automáticas: {n} de {l}", { n: uso.n, l: cfg.limiteDiario });
}

// Um clique: pede a permissão do site. O service worker põe na lista e já liga nesta aba (sem recarregar),
// mesmo que o Chrome feche o popup ao mostrar o pedido de permissão.
async function ligarAutomatico(aba, host) {
  await chrome.storage.local.set({ ligarPendente: { host, tabId: aba.id } });
  const ok = await chrome.permissions.request({ origins: [`https://${host}/*`] });
  if (!ok) await chrome.storage.local.remove("ligarPendente");
}
chrome.storage.onChanged.addListener((m) => { if (m.sitesAutomaticos || m.sitesPausados) mostrar(); });
$("opcoes").onclick = () => chrome.runtime.openOptionsPage();
mostrar();
