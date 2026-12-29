# Idiomas da Fixa no Windows (usado por revisor.ps1, configurar-atalhos.ps1 e instalar.ps1).
# - Interface: português, inglês, espanhol, alemão ou francês. O texto em português é a chave; $TRAD guarda o inglês e $TRAD3 os outros três. {0}, {1}... são trocados pelos valores.
# - Tradução: "meu idioma" e "traduzir para" (os mesmos códigos do Chrome; o pedido à IA usa o nome em inglês).

$IDIOMAS = [ordered]@{
  'pt-BR' = @('Português (Brasil)', 'Brazilian Portuguese', 'PT'); 'pt-PT' = @('Português (Portugal)', 'European Portuguese', 'PT')
  'en' = @('English', 'English', 'EN'); 'es' = @('Español', 'Spanish', 'ES'); 'fr' = @('Français', 'French', 'FR')
  'de' = @('Deutsch', 'German', 'DE'); 'it' = @('Italiano', 'Italian', 'IT'); 'nl' = @('Nederlands', 'Dutch', 'NL')
  'pl' = @('Polski', 'Polish', 'PL'); 'sv' = @('Svenska', 'Swedish', 'SV'); 'tr' = @('Türkçe', 'Turkish', 'TR')
  'ru' = @('Русский', 'Russian', 'RU'); 'uk' = @('Українська', 'Ukrainian', 'UK'); 'ar' = @('العربية', 'Arabic', 'AR')
  'hi' = @('हिन्दी', 'Hindi', 'HI'); 'ja' = @('日本語', 'Japanese', 'JA'); 'ko' = @('한국어', 'Korean', 'KO')
  'zh' = @('中文（简体）', 'Simplified Chinese', 'ZH')
}

function Get-IdiomaSistema {
  $n = (Get-UICulture).Name
  if ($n -like 'pt-PT*') { return 'pt-PT' }
  if ($n -like 'pt*') { return 'pt-BR' }
  $b = if ($n.Length -ge 2) { $n.Substring(0, 2).ToLower() } else { 'en' }
  if ($IDIOMAS.Contains($b)) { $b } else { 'en' }
}
# Meu idioma e para onde traduzir, com os padrões quando estão vazios.
function Get-IdiomasTraducao($cfg) {
  $meu = if ($cfg.meuIdioma -and $IDIOMAS.Contains("$($cfg.meuIdioma)")) { "$($cfg.meuIdioma)" } else { Get-IdiomaSistema }
  $para = if ($cfg.traduzirPara -and $IDIOMAS.Contains("$($cfg.traduzirPara)")) { "$($cfg.traduzirPara)" } elseif ($meu -eq 'en') { 'es' } else { 'en' }
  if ($para -eq $meu) { $para = if ($meu -eq 'en') { 'es' } else { 'en' } }
  @{ meu = $meu; para = $para }
}

# Interface: "auto" segue o idioma do Windows.
function Get-IdiomaUI([string]$pref) {
  $todos = 'pt', 'en', 'es', 'de', 'fr'
  if ($todos -contains $pref) { return $pref }
  $n = (Get-UICulture).Name; $b = if ($n.Length -ge 2) { $n.Substring(0, 2).ToLower() } else { 'en' }
  if ($todos -contains $b) { $b } else { 'en' }
}
$script:IdiomaUI = Get-IdiomaUI 'auto'
function Set-IdiomaInterface($cfg) {
  $script:IdiomaUI = Get-IdiomaUI "$($cfg.idiomaInterface)"
}
function T([string]$pt) {
  $s = $pt
  if ($script:IdiomaUI -ne 'pt' -and $TRAD.ContainsKey($pt)) {
    $i = [array]::IndexOf(@('es', 'de', 'fr'), $script:IdiomaUI)
    $s = if ($i -ge 0 -and $TRAD3.ContainsKey($pt)) { $TRAD3[$pt][$i] } else { $TRAD[$pt] }
  }
  if ($args.Count) { $s -f $args } else { $s }
}

$TRAD = New-Object 'System.Collections.Generic.Dictionary[string,string]' ([StringComparer]::Ordinal)
foreach ($par in @(
  # menu, bandeja e avisos
  @('Revisando…', 'Checking…'), @('Corrigir', 'Correct'), @('Formal', 'Formal'), @('Mais curto', 'Shorter'), @('Mais simples', 'Simpler'),
  @('Traduzir ({0} ⇄ {1})', 'Translate ({0} ⇄ {1})'),
  @('Falta a chave do {0}. Abra Fixa - configurar no menu Iniciar.', 'The {0} key is missing. Open Fixa - configurar from the Start menu.'),
  @('Desativado nesta janela ({0}). Nada foi enviado.', 'Turned off in this window ({0}). Nothing was sent.'),
  @('Selecione um texto antes de usar o atalho.', 'Select some text before using the shortcut.'),
  @('O texto parece ter {0}. Nada foi enviado.', 'The text seems to contain {0}. Nothing was sent.'),
  @('CPF', 'a CPF number'), @('número de cartão', 'a card number'), @('IBAN', 'an IBAN'), @('número de seguro social (SSN)', 'a Social Security number'),
  @('A IA devolveu um texto vazio. Nada foi alterado.', 'The AI returned empty text. Nothing was changed.'),
  @('Nenhum erro encontrado.', 'No errors found.'), @('Erro: {0}', 'Error: {0}'),
  @('Fixa ({0} corrige, {1} menu)', 'Fixa ({0} corrects, {1} menu)'),
  @('Configurar atalhos e estilo…', 'Settings (shortcuts, style, AI)…'), @('Abrir a pasta da Fixa', 'Open the Fixa folder'),
  @('Fechar a Fixa', 'Quit Fixa'),
  @('Outro programa já usa {0}. Troque em Configurar atalhos.', 'Another program already uses {0}. Change it in Fixa - configurar.'),
  # provedores
  @('Ollama (no seu computador)', 'Ollama (on your computer)'), @('LM Studio (no seu computador)', 'LM Studio (on your computer)'),
  @('Mistral (Europa)', 'Mistral (Europe)'), @('Outro compatível com OpenAI', 'Other OpenAI-compatible'),
  # erros dos provedores
  @('Não encontrei o {0}. Ele está aberto?', "Couldn't find {0}. Is it running?"), @('Sem conexão com o {0}.', 'No connection to {0}.'),
  @('O {0} está demorando demais agora. Tente de novo em alguns minutos.', '{0} is taking too long right now. Try again in a few minutes.'),
  @('Chave do {0} inválida. Salve de novo em Fixa - configurar.', 'Invalid {0} key. Save it again in Fixa - configurar.'),
  @("Modelo '{0}' não encontrado.", "Model '{0}' not found."),
  @('Limite grátis do Gemini atingido. Tente mais tarde (renova todo dia).', 'Gemini free limit reached. Try later (it resets daily).'),
  @('O {0} está sobrecarregado agora. Tente de novo em alguns minutos.', '{0} is overloaded right now. Try again in a few minutes.'),
  @('Erro do {0} ({1}): {2}', '{0} error ({1}): {2}'), @('O {0} não respondeu.', "{0} didn't respond."),
  @('O {0} não revisou esse texto (bloqueado).', "{0} didn't check this text (blocked)."), @('O {0} não devolveu resposta.', '{0} returned no answer.'),
  @('Texto longo demais para revisar de uma vez.', 'Text too long to check in one go.'),
  @('O {0} demorou demais. O modelo pode ser pesado para este computador: tente um menor.', '{0} took too long. The model may be too heavy for this computer: try a smaller one.'),
  @('O {0} está demorando demais agora.', '{0} is taking too long right now.'),
  @("Modelo '{0}' não encontrado no {1}.", "Model '{0}' not found on {1}."),
  @('Limite do {0} atingido (ou falta crédito na conta). Tente mais tarde.', '{0} limit reached (or the account is out of credit). Try later.'),
  @('O {0} está com problema agora. {1}', '{0} is having trouble right now. {1}'),
  @('O Claude não revisou esse texto (recusado).', "Claude didn't check this text (refused)."),
  @('O Claude está demorando demais agora. Tente de novo.', 'Claude is taking too long right now. Try again.'),
  @('Essa chave do Claude não tem permissão para esse modelo.', "This Claude key doesn't have access to this model."),
  @('Informe o endereço do servidor em Fixa - configurar.', 'Enter the server address in Fixa - configurar.'),
  @('Escolha o modelo do {0} em Fixa - configurar.', 'Choose the {0} model in Fixa - configurar.'),
  @('Corrigido com {0} (reserva). Motivo: {1}', 'Corrected with {0} (backup). Reason: {1}'),
  @('✓ Corrigido', '✓ Corrected'), @('Desfazer', 'Undo'), @('Corrigir o texto copiado', 'Correct the copied text'),
  @('Copie um texto antes (Ctrl+C).', 'Copy some text first (Ctrl+C).'),
  @('Texto copiado corrigido ✓ Cole onde quiser (Ctrl+V).', 'Copied text corrected ✓ Paste it anywhere (Ctrl+V).'),
  # janela Fixa - configurar
  @('Configurar a Fixa', 'Fixa settings'),
  @('Clique na caixa e aperte a combinação que quiser (ex.: Ctrl + Alt + K).', 'Click the box and press the combination you want (e.g. Ctrl + Alt + K).'),
  @('Aperte a combinação…', 'Press the combination…'),
  @('Use uma letra, um número ou F1 a F12 junto com as teclas especiais.', 'Use a letter, a number or F1 to F12 together with the modifier keys.'),
  @('Use pelo menos duas teclas especiais (ex.: Ctrl + Alt), para não atrapalhar outros programas.', "Use at least two modifier keys (e.g. Ctrl + Alt), so other programs aren't affected."),
  @('Essa combinação já está no outro atalho.', 'That combination is already used by the other shortcut.'),
  @('Clique em Salvar para usar a nova combinação.', 'Click Save to use the new combination.'),
  @('Corrigir o texto selecionado', 'Correct the selected text'),
  @('Abrir o menu (formal, curto, simples, traduzir)', 'Open the menu (formal, shorter, simpler, translate)'),
  @('Seu jeito de escrever (a Fixa segue sempre)', 'Your writing style (Fixa always follows it)'),
  @('Ex.: uso "você", nunca "tu". Frases curtas. (Fica igual no Chrome.)', 'E.g.: British spelling. Short sentences. (Same in Chrome.)'),
  @('IA que corrige', 'AI that corrects'), @('Provedor', 'Provider'), @('Modelo', 'Model'), @('Endereço do servidor', 'Server address'),
  @('Chave da API', 'API key'), @(' (opcional)', ' (optional)'), @('  ✓ salva (cole outra só para trocar)', '  ✓ saved (paste another only to replace it)'),
  @('Faixa grátis (aistudio.google.com). Na faixa grátis o Google pode usar os textos.', 'Free tier (aistudio.google.com). On the free tier, Google may use your texts.'),
  @('Grátis e 100% local: o texto não sai do computador. Instale em ollama.com e rode: ollama pull gemma4:e4b', 'Free and 100% local: the text never leaves your computer. Install from ollama.com and run: ollama pull gemma4:e4b'),
  @('Grátis e 100% local. Carregue um modelo no LM Studio e ligue o servidor local (aba Developer).', 'Free and 100% local. Load a model in LM Studio and start the local server (Developer tab).'),
  @('Pago por uso. Pela API, não usa os textos para treinar. Chave em platform.openai.com.', "Pay per use. It doesn't train on API texts. Get a key at platform.openai.com."),
  @('Empresa europeia. Na API paga, não usa os textos para treinar. Chave em console.mistral.ai.', "European company. On the paid API, it doesn't train on your texts. Get a key at console.mistral.ai."),
  @('Pago por uso. Haiku: barato e rápido; Sonnet e Opus: melhores e mais caros. Não usa os textos da API para treinar.', "Pay per use. Haiku: cheap and fast; Sonnet and Opus: better and pricier. It doesn't train on API texts."),
  @('Qualquer servidor que fale a API da OpenAI. Informe o endereço terminado em /v1. Chave opcional.', 'Any server that speaks the OpenAI API. Enter the address ending in /v1. Key optional.'),
  @('Os atalhos funcionam em qualquer programa enquanto a Fixa estiver aberta (ícone da arara perto do relógio).', 'The shortcuts work in any program while Fixa is running (macaw icon near the clock).'),
  @('Atalhos padrão', 'Default shortcuts'), @('Fechar', 'Close'), @('Salvar', 'Save'),
  @('Padrão: Ctrl + Alt + K e Ctrl + Alt + J. Clique em Salvar.', 'Default: Ctrl + Alt + K and Ctrl + Alt + J. Click Save.'),
  @('falta colar a chave do {0}.', 'paste the {0} key.'),
  @('Salvo ✓  {0}  |  Corrigir: {1}  |  Menu: {2}', 'Saved ✓  {0}  |  Correct: {1}  |  Menu: {2}'),
  @('Não deu para salvar: {0}', "Couldn't save: {0}"),
  @('Idioma da Fixa', "Fixa's language"),
  @('Automático (do Windows)', 'Automatic (from Windows)'), @('Meu idioma', 'My language'), @('Traduzir para', 'Translate to'),
  # instalador
  @('Fixa removida da inicialização e do menu Iniciar. A pasta e a chave continuam aqui; apague a pasta se quiser.', 'Fixa removed from startup and the Start menu. The folder and the key are still here; delete the folder if you want.'),
  @('No Chrome, remova a extensão em chrome://extensions.', 'In Chrome, remove the extension at chrome://extensions.'),
  @('== Instalando a Fixa ==', '== Installing Fixa =='), @('1. IA: já configurada.', '1. AI: already set up.'),
  @('1. IA: você escolhe no fim (Gemini, Claude, OpenAI, Mistral ou local).', '1. AI: you choose at the end (Gemini, Claude, OpenAI, Mistral or local).'),
  @('2. Configurações: ok.', '2. Settings: ok.'), @('3. Abre junto com o Windows e está no menu Iniciar.', '3. Starts with Windows and is in the Start menu.'),
  @('4. Fixa aberta: veja a arara perto do relógio (pode estar na setinha ^).', '4. Fixa is running: look for the macaw near the clock (it may be under the ^ arrow).'),
  @('4. A Fixa não abriu. Veja o arquivo revisor.log.', "4. Fixa didn't start. See revisor.log."),
  @('Abrindo a janela Fixa - configurar: escolha a IA e cole a chave.', 'Opening the Fixa - configurar window: choose the AI and paste the key.'),
  @('Pronto! Selecione um texto em qualquer programa e aperte Ctrl + Alt + K (ou Ctrl + Alt + J para o menu).', 'Done! Select text in any program and press Ctrl + Alt + K (or Ctrl + Alt + J for the menu).'),
  @('Para o Chrome:', 'For Chrome:'),
  @('  1. Abra chrome://extensions e ligue o "Modo do desenvolvedor".', '  1. Open chrome://extensions and turn on "Developer mode".'),
  @('  2. Clique em "Carregar sem compactação" e cole o caminho da pasta (já copiado, Ctrl+V): {0}', '  2. Click "Load unpacked" and paste the folder path (already copied, Ctrl+V): {0}'),
  @('  3. Clique na arara, abra as opções, escolha a IA, cole a chave e clique em Testar conexão.', '  3. Click the macaw, open the options, choose the AI, paste the key and click Test connection.'),
  @('  (A pasta dist ainda não existe: rode "npm install" e "npm run build" dentro de chrome-extensao.)', "  (The dist folder doesn't exist yet: run ""npm install"" and ""npm run build"" inside chrome-extensao.)")
)) { $TRAD[$par[0]] = $par[1] }

# espanhol, alemão e francês
$TRAD3 = New-Object 'System.Collections.Generic.Dictionary[string,string[]]' ([StringComparer]::Ordinal)
foreach ($par in @(
  @('Revisando…', 'Revisando…', 'Wird geprüft…', 'Vérification…'),
  @('Corrigir', 'Corregir', 'Korrigieren', 'Corriger'),
  @('Formal', 'Formal', 'Förmlich', 'Formel'),
  @('Mais curto', 'Más corto', 'Kürzer', 'Plus court'),
  @('Mais simples', 'Más simple', 'Einfacher', 'Plus simple'),
  @('Traduzir ({0} ⇄ {1})', 'Traducir ({0} ⇄ {1})', 'Übersetzen ({0} ⇄ {1})', 'Traduire ({0} ⇄ {1})'),
  @('Falta a chave do {0}. Abra Fixa - configurar no menu Iniciar.', 'Falta la clave de {0}. Abre Fixa - configurar en el menú Inicio.', 'Der Schlüssel für {0} fehlt. Öffne Fixa - configurar im Startmenü.', 'La clé {0} manque. Ouvrez Fixa - configurar dans le menu Démarrer.'),
  @('Desativado nesta janela ({0}). Nada foi enviado.', 'Desactivado en esta ventana ({0}). No se envió nada.', 'In diesem Fenster deaktiviert ({0}). Es wurde nichts gesendet.', 'Désactivé dans cette fenêtre ({0}). Rien n''a été envoyé.'),
  @('Selecione um texto antes de usar o atalho.', 'Selecciona un texto antes de usar el atajo.', 'Markiere Text, bevor du das Tastenkürzel benutzt.', 'Sélectionnez un texte avant d''utiliser le raccourci.'),
  @('O texto parece ter {0}. Nada foi enviado.', 'El texto parece contener {0}. No se envió nada.', 'Der Text enthält anscheinend {0}. Es wurde nichts gesendet.', 'Le texte semble contenir {0}. Rien n''a été envoyé.'),
  @('CPF', 'un número de CPF', 'eine CPF-Nummer', 'un numéro CPF'),
  @('número de cartão', 'un número de tarjeta', 'eine Kartennummer', 'un numéro de carte'),
  @('IBAN', 'un IBAN', 'eine IBAN', 'un IBAN'),
  @('número de seguro social (SSN)', 'un número de seguro social (SSN)', 'eine Sozialversicherungsnummer (SSN)', 'un numéro de sécurité sociale (SSN)'),
  @('A IA devolveu um texto vazio. Nada foi alterado.', 'La IA devolvió un texto vacío. No se cambió nada.', 'Die KI hat einen leeren Text geliefert. Es wurde nichts geändert.', 'L''IA a renvoyé un texte vide. Rien n''a été modifié.'),
  @('Nenhum erro encontrado.', 'No se encontraron errores.', 'Keine Fehler gefunden.', 'Aucune faute trouvée.'),
  @('Erro: {0}', 'Error: {0}', 'Fehler: {0}', 'Erreur : {0}'),
  @('Fixa ({0} corrige, {1} menu)', 'Fixa ({0} corrige, {1} menú)', 'Fixa ({0} korrigiert, {1} Menü)', 'Fixa ({0} corrige, {1} menu)'),
  @('Configurar atalhos e estilo…', 'Configurar atajos y estilo…', 'Tastenkürzel und Stil einstellen…', 'Régler les raccourcis et le style…'),
  @('Abrir a pasta da Fixa', 'Abrir la carpeta de Fixa', 'Fixa-Ordner öffnen', 'Ouvrir le dossier de Fixa'),
  @('Fechar a Fixa', 'Cerrar Fixa', 'Fixa beenden', 'Quitter Fixa'),
  @('Outro programa já usa {0}. Troque em Configurar atalhos.', 'Otro programa ya usa {0}. Cámbialo en Fixa - configurar.', 'Ein anderes Programm nutzt schon {0}. Ändere es in Fixa - configurar.', 'Un autre programme utilise déjà {0}. Changez-le dans Fixa - configurar.'),
  @('Ollama (no seu computador)', 'Ollama (en tu ordenador)', 'Ollama (auf deinem Computer)', 'Ollama (sur votre ordinateur)'),
  @('LM Studio (no seu computador)', 'LM Studio (en tu ordenador)', 'LM Studio (auf deinem PC)', 'LM Studio (sur votre PC)'),
  @('Mistral (Europa)', 'Mistral (Europa)', 'Mistral (Europa)', 'Mistral (Europe)'),
  @('Outro compatível com OpenAI', 'Otro compatible con OpenAI', 'Anderer OpenAI-kompatibler', 'Autre compatible OpenAI'),
  @('Não encontrei o {0}. Ele está aberto?', 'No encontré {0}. ¿Está abierto?', '{0} nicht gefunden. Läuft es?', '{0} introuvable. Est-il ouvert ?'),
  @('Sem conexão com o {0}.', 'Sin conexión con {0}.', 'Keine Verbindung zu {0}.', 'Pas de connexion à {0}.'),
  @('O {0} está demorando demais agora. Tente de novo em alguns minutos.', '{0} está tardando demasiado. Inténtalo de nuevo en unos minutos.', '{0} braucht gerade zu lange. Versuche es in ein paar Minuten erneut.', '{0} met trop de temps en ce moment. Réessayez dans quelques minutes.'),
  @('Chave do {0} inválida. Salve de novo em Fixa - configurar.', 'Clave de {0} no válida. Guárdala de nuevo en Fixa - configurar.', 'Ungültiger Schlüssel für {0}. Speichere ihn in Fixa - configurar neu.', 'Clé {0} invalide. Enregistrez-la de nouveau dans Fixa - configurar.'),
  @('Modelo ''{0}'' não encontrado.', 'Modelo ''{0}'' no encontrado.', 'Modell ''{0}'' nicht gefunden.', 'Modèle ''{0}'' introuvable.'),
  @('Limite grátis do Gemini atingido. Tente mais tarde (renova todo dia).', 'Límite gratuito de Gemini alcanzado. Prueba más tarde (se renueva cada día).', 'Kostenloses Gemini-Limit erreicht. Versuche es später (wird täglich erneuert).', 'Limite gratuite de Gemini atteinte. Réessayez plus tard (renouvelée chaque jour).'),
  @('O {0} está sobrecarregado agora. Tente de novo em alguns minutos.', '{0} está sobrecargado. Inténtalo de nuevo en unos minutos.', '{0} ist gerade überlastet. Versuche es in ein paar Minuten erneut.', '{0} est surchargé en ce moment. Réessayez dans quelques minutes.'),
  @('Erro do {0} ({1}): {2}', 'Error de {0} ({1}): {2}', 'Fehler von {0} ({1}): {2}', 'Erreur de {0} ({1}) : {2}'),
  @('O {0} não respondeu.', '{0} no respondió.', '{0} hat nicht geantwortet.', '{0} n''a pas répondu.'),
  @('O {0} não revisou esse texto (bloqueado).', '{0} no revisó este texto (bloqueado).', '{0} hat diesen Text nicht geprüft (blockiert).', '{0} n''a pas vérifié ce texte (bloqué).'),
  @('O {0} não devolveu resposta.', '{0} no devolvió respuesta.', '{0} hat keine Antwort geliefert.', '{0} n''a renvoyé aucune réponse.'),
  @('Texto longo demais para revisar de uma vez.', 'Texto demasiado largo para revisarlo de una vez.', 'Der Text ist zu lang, um ihn auf einmal zu prüfen.', 'Texte trop long pour être vérifié en une fois.'),
  @('O {0} demorou demais. O modelo pode ser pesado para este computador: tente um menor.', '{0} tardó demasiado. Puede que el modelo sea pesado para este ordenador: prueba uno más pequeño.', '{0} hat zu lange gebraucht. Vielleicht ist das Modell zu groß für diesen Computer: Probiere ein kleineres.', '{0} a mis trop de temps. Le modèle est peut-être trop lourd pour cet ordinateur : essayez-en un plus petit.'),
  @('O {0} está demorando demais agora.', '{0} está tardando demasiado ahora.', '{0} braucht gerade zu lange.', '{0} met trop de temps en ce moment.'),
  @('Modelo ''{0}'' não encontrado no {1}.', 'Modelo ''{0}'' no encontrado en {1}.', 'Modell ''{0}'' bei {1} nicht gefunden.', 'Modèle ''{0}'' introuvable sur {1}.'),
  @('Limite do {0} atingido (ou falta crédito na conta). Tente mais tarde.', 'Límite de {0} alcanzado (o falta saldo en la cuenta). Prueba más tarde.', 'Limit von {0} erreicht (oder kein Guthaben mehr). Versuche es später.', 'Limite de {0} atteinte (ou plus de crédit sur le compte). Réessayez plus tard.'),
  @('O {0} está com problema agora. {1}', '{0} tiene problemas ahora. {1}', '{0} hat gerade Probleme. {1}', '{0} a un problème en ce moment. {1}'),
  @('O Claude não revisou esse texto (recusado).', 'Claude no revisó este texto (rechazado).', 'Claude hat diesen Text nicht geprüft (abgelehnt).', 'Claude n''a pas vérifié ce texte (refusé).'),
  @('O Claude está demorando demais agora. Tente de novo.', 'Claude está tardando demasiado. Inténtalo de nuevo.', 'Claude braucht gerade zu lange. Versuche es erneut.', 'Claude met trop de temps en ce moment. Réessayez.'),
  @('Essa chave do Claude não tem permissão para esse modelo.', 'Esta clave de Claude no tiene permiso para ese modelo.', 'Dieser Claude-Schlüssel hat keinen Zugriff auf dieses Modell.', 'Cette clé Claude n''a pas accès à ce modèle.'),
  @('Informe o endereço do servidor em Fixa - configurar.', 'Indica la dirección del servidor en Fixa - configurar.', 'Gib die Serveradresse in Fixa - configurar ein.', 'Indiquez l''adresse du serveur dans Fixa - configurar.'),
  @('Escolha o modelo do {0} em Fixa - configurar.', 'Elige el modelo de {0} en Fixa - configurar.', 'Wähle das Modell von {0} in Fixa - configurar.', 'Choisissez le modèle {0} dans Fixa - configurar.'),
  @('Corrigido com {0} (reserva). Motivo: {1}', 'Corregido con {0} (reserva). Motivo: {1}', 'Mit {0} korrigiert (Reserve). Grund: {1}', 'Corrigé avec {0} (secours). Raison : {1}'),
  @('✓ Corrigido', '✓ Corregido', '✓ Korrigiert', '✓ Corrigé'),
  @('Desfazer', 'Deshacer', 'Rückgängig', 'Annuler'),
  @('Corrigir o texto copiado', 'Corregir el texto copiado', 'Kopierten Text korrigieren', 'Corriger le texte copié'),
  @('Copie um texto antes (Ctrl+C).', 'Copia un texto antes (Ctrl+C).', 'Kopiere zuerst einen Text (Strg+C).', 'Copiez d''abord un texte (Ctrl+C).'),
  @('Texto copiado corrigido ✓ Cole onde quiser (Ctrl+V).', 'Texto copiado corregido ✓ Pégalo donde quieras (Ctrl+V).', 'Kopierter Text korrigiert ✓ Füge ihn beliebig ein (Strg+V).', 'Texte copié corrigé ✓ Collez-le où vous voulez (Ctrl+V).'),
  @('Configurar a Fixa', 'Configurar Fixa', 'Fixa einstellen', 'Régler Fixa'),
  @('Clique na caixa e aperte a combinação que quiser (ex.: Ctrl + Alt + K).', 'Haz clic en la casilla y pulsa la combinación que quieras.', 'Klicke in das Feld und drücke die gewünschte Kombination.', 'Cliquez dans la case et tapez la combinaison voulue.'),
  @('Aperte a combinação…', 'Pulsa la combinación…', 'Kombination drücken…', 'Tapez la combinaison…'),
  @('Use uma letra, um número ou F1 a F12 junto com as teclas especiais.', 'Usa una letra, un número o F1 a F12 junto con las teclas especiales.', 'Nimm einen Buchstaben, eine Zahl oder F1 bis F12 zusammen mit den Sondertasten.', 'Utilisez une lettre, un chiffre ou F1 à F12 avec les touches spéciales.'),
  @('Use pelo menos duas teclas especiais (ex.: Ctrl + Alt), para não atrapalhar outros programas.', 'Usa al menos dos teclas especiales (p. ej.: Ctrl + Alt), para no molestar a otros programas.', 'Nimm mindestens zwei Sondertasten (z. B. Strg + Alt), um andere Programme nicht zu stören.', 'Utilisez au moins deux touches spéciales (ex. : Ctrl + Alt), pour ne pas gêner les autres programmes.'),
  @('Essa combinação já está no outro atalho.', 'Esa combinación ya está en el otro atajo.', 'Diese Kombination nutzt schon das andere Kürzel.', 'Cette combinaison est déjà celle de l''autre raccourci.'),
  @('Clique em Salvar para usar a nova combinação.', 'Haz clic en Guardar para usar la nueva combinación.', 'Klicke auf Speichern, um die neue Kombination zu nutzen.', 'Cliquez sur Enregistrer pour utiliser la nouvelle combinaison.'),
  @('Corrigir o texto selecionado', 'Corregir el texto seleccionado', 'Markierten Text korrigieren', 'Corriger le texte sélectionné'),
  @('Abrir o menu (formal, curto, simples, traduzir)', 'Abrir el menú (formal, corto, simple, traducir)', 'Menü öffnen (förmlich, kürzer, einfacher, übersetzen)', 'Ouvrir le menu (formel, court, simple, traduire)'),
  @('Seu jeito de escrever (a Fixa segue sempre)', 'Tu forma de escribir (Fixa la sigue siempre)', 'Dein Schreibstil (Fixa folgt ihm immer)', 'Votre façon d''écrire (Fixa la suit toujours)'),
  @('Ex.: uso "você", nunca "tu". Frases curtas. (Fica igual no Chrome.)', 'P. ej.: uso "tú". Frases cortas. (Igual en Chrome.)', 'Z. B.: Ich duze. Kurze Sätze. (Gleich in Chrome.)', 'Ex. : je tutoie. Phrases courtes. (Identique dans Chrome.)'),
  @('IA que corrige', 'IA que corrige', 'KI, die korrigiert', 'IA qui corrige'),
  @('Provedor', 'Proveedor', 'Anbieter', 'Fournisseur'),
  @('Modelo', 'Modelo', 'Modell', 'Modèle'),
  @('Endereço do servidor', 'Dirección del servidor', 'Serveradresse', 'Adresse du serveur'),
  @('Chave da API', 'Clave de la API', 'API-Schlüssel', 'Clé API'),
  @(' (opcional)', ' (opcional)', ' (optional)', ' (facultatif)'),
  @('  ✓ salva (cole outra só para trocar)', '  ✓ guardada (pega otra solo para cambiarla)', '  ✓ gespeichert (neuen nur zum Ersetzen einfügen)', '  ✓ enregistrée (collez-en une autre pour la changer)'),
  @('Faixa grátis (aistudio.google.com). Na faixa grátis o Google pode usar os textos.', 'Nivel gratuito (aistudio.google.com). En él, Google puede usar los textos.', 'Kostenlose Stufe (aistudio.google.com). Dort kann Google die Texte nutzen.', 'Offre gratuite (aistudio.google.com). Google peut alors utiliser les textes.'),
  @('Grátis e 100% local: o texto não sai do computador. Instale em ollama.com e rode: ollama pull gemma4:e4b', 'Gratis y 100% local: el texto no sale del ordenador. Instala desde ollama.com y ejecuta: ollama pull gemma4:e4b', 'Kostenlos, 100 % lokal: Der Text bleibt auf dem Computer. Von ollama.com installieren, dann: ollama pull gemma4:e4b', 'Gratuit et 100 % local : le texte reste sur l''ordinateur. Installez depuis ollama.com, puis : ollama pull gemma4:e4b'),
  @('Grátis e 100% local. Carregue um modelo no LM Studio e ligue o servidor local (aba Developer).', 'Gratis y 100% local. Carga un modelo en LM Studio y activa el servidor local (pestaña Developer).', 'Kostenlos, 100 % lokal. Lade in LM Studio ein Modell und starte den lokalen Server (Tab Developer).', 'Gratuit et 100 % local. Chargez un modèle dans LM Studio et démarrez le serveur local (onglet Developer).'),
  @('Pago por uso. Pela API, não usa os textos para treinar. Chave em platform.openai.com.', 'Pago por uso. Por la API, no usa los textos para entrenar. Clave en platform.openai.com.', 'Bezahlung nach Nutzung. Kein Training mit API-Texten. Schlüssel auf platform.openai.com.', 'Paiement à l''usage. Pas d''entraînement avec les textes de l''API. Clé sur platform.openai.com.'),
  @('Empresa europeia. Na API paga, não usa os textos para treinar. Chave em console.mistral.ai.', 'Empresa europea. En la API de pago, no usa los textos para entrenar. Clave en console.mistral.ai.', 'Europäisches Unternehmen. Kein Training in der bezahlten API. Schlüssel auf console.mistral.ai.', 'Entreprise européenne. Pas d''entraînement avec l''API payante. Clé sur console.mistral.ai.'),
  @('Pago por uso. Haiku: barato e rápido; Sonnet e Opus: melhores e mais caros. Não usa os textos da API para treinar.', 'Pago por uso. Haiku: barato y rápido; Sonnet y Opus: mejores y más caros. No usa los textos de la API para entrenar.', 'Bezahlung nach Nutzung. Haiku: günstig, schnell; Sonnet und Opus: besser, teurer. Kein Training mit API-Texten.', 'Paiement à l''usage. Haiku : rapide et bon marché ; Sonnet et Opus : meilleurs, plus chers. Pas d''entraînement.'),
  @('Qualquer servidor que fale a API da OpenAI. Informe o endereço terminado em /v1. Chave opcional.', 'Cualquier servidor con la API de OpenAI. Indica la dirección terminada en /v1. Clave opcional.', 'Jeder Server mit OpenAI-API. Adresse mit /v1 am Ende eingeben. Schlüssel optional.', 'Tout serveur avec l''API OpenAI. Indiquez l''adresse finissant par /v1. Clé facultative.'),
  @('Os atalhos funcionam em qualquer programa enquanto a Fixa estiver aberta (ícone da arara perto do relógio).', 'Los atajos funcionan en cualquier programa mientras Fixa esté abierta (guacamayo junto al reloj).', 'Die Kürzel funktionieren in jedem Programm, solange Fixa läuft (Ara-Symbol neben der Uhr).', 'Les raccourcis marchent dans tous les programmes tant que Fixa est ouvert (ara près de l''horloge).'),
  @('Atalhos padrão', 'Predeterminados', 'Standardkürzel', 'Par défaut'),
  @('Fechar', 'Cerrar', 'Schließen', 'Fermer'),
  @('Salvar', 'Guardar', 'Speichern', 'Enregistrer'),
  @('Padrão: Ctrl + Alt + K e Ctrl + Alt + J. Clique em Salvar.', 'Predeterminado: Ctrl + Alt + K y Ctrl + Alt + J. Haz clic en Guardar.', 'Standard: Strg + Alt + K und Strg + Alt + J. Klicke auf Speichern.', 'Par défaut : Ctrl + Alt + K et Ctrl + Alt + J. Cliquez sur Enregistrer.'),
  @('falta colar a chave do {0}.', 'falta pegar la clave de {0}.', 'der Schlüssel für {0} fehlt noch.', 'il manque la clé {0}.'),
  @('Salvo ✓  {0}  |  Corrigir: {1}  |  Menu: {2}', 'Guardado ✓  {0}  |  Corregir: {1}  |  Menú: {2}', 'Gespeichert ✓  {0}  |  Korrigieren: {1}  |  Menü: {2}', 'Enregistré ✓  {0}  |  Corriger : {1}  |  Menu : {2}'),
  @('Não deu para salvar: {0}', 'No se pudo guardar: {0}', 'Speichern nicht möglich: {0}', 'Enregistrement impossible : {0}'),
  @('Idioma da Fixa', 'Idioma de Fixa', 'Sprache von Fixa', 'Langue de Fixa'),
  @('Automático (do Windows)', 'Automático (Windows)', 'Automatisch (Windows)', 'Automatique (Windows)'),
  @('Meu idioma', 'Mi idioma', 'Meine Sprache', 'Ma langue'),
  @('Traduzir para', 'Traducir a', 'Übersetzen in', 'Traduire vers'),
  @('Fixa removida da inicialização e do menu Iniciar. A pasta e a chave continuam aqui; apague a pasta se quiser.', 'Fixa ya no se inicia con Windows ni está en el menú Inicio. La carpeta y la clave siguen aquí; borra la carpeta si quieres.', 'Fixa wurde aus Autostart und Startmenü entfernt. Ordner und Schlüssel sind noch da; lösche den Ordner, wenn du willst.', 'Fixa retiré du démarrage et du menu Démarrer. Le dossier et la clé sont toujours là ; supprimez le dossier si vous voulez.'),
  @('No Chrome, remova a extensão em chrome://extensions.', 'En Chrome, quita la extensión en chrome://extensions.', 'Entferne die Erweiterung in Chrome unter chrome://extensions.', 'Dans Chrome, supprimez l''extension dans chrome://extensions.'),
  @('== Instalando a Fixa ==', '== Instalando Fixa ==', '== Fixa wird installiert ==', '== Installation de Fixa =='),
  @('1. IA: já configurada.', '1. IA: ya configurada.', '1. KI: schon eingerichtet.', '1. IA : déjà configurée.'),
  @('1. IA: você escolhe no fim (Gemini, Claude, OpenAI, Mistral ou local).', '1. IA: la eliges al final (Gemini, Claude, OpenAI, Mistral o local).', '1. KI: wählst du am Ende (Gemini, Claude, OpenAI, Mistral oder lokal).', '1. IA : à choisir à la fin (Gemini, Claude, OpenAI, Mistral ou locale).'),
  @('2. Configurações: ok.', '2. Configuración: ok.', '2. Einstellungen: ok.', '2. Réglages : ok.'),
  @('3. Abre junto com o Windows e está no menu Iniciar.', '3. Se abre con Windows y está en el menú Inicio.', '3. Startet mit Windows und steht im Startmenü.', '3. S''ouvre avec Windows et se trouve dans le menu Démarrer.'),
  @('4. Fixa aberta: veja a arara perto do relógio (pode estar na setinha ^).', '4. Fixa está abierta: mira el guacamayo junto al reloj (puede estar en la flecha ^).', '4. Fixa läuft: Der Ara ist neben der Uhr (vielleicht unter dem Pfeil ^).', '4. Fixa est ouvert : l''ara est près de l''horloge (peut-être sous la flèche ^).'),
  @('4. A Fixa não abriu. Veja o arquivo revisor.log.', '4. Fixa no se abrió. Mira el archivo revisor.log.', '4. Fixa ist nicht gestartet. Siehe revisor.log.', '4. Fixa ne s''est pas ouvert. Voir le fichier revisor.log.'),
  @('Abrindo a janela Fixa - configurar: escolha a IA e cole a chave.', 'Abriendo la ventana Fixa - configurar: elige la IA y pega la clave.', 'Das Fenster Fixa - configurar öffnet sich: KI wählen und Schlüssel einfügen.', 'Ouverture de la fenêtre Fixa - configurar : choisissez l''IA et collez la clé.'),
  @('Pronto! Selecione um texto em qualquer programa e aperte Ctrl + Alt + K (ou Ctrl + Alt + J para o menu).', '¡Listo! Selecciona un texto en cualquier programa y pulsa Ctrl + Alt + K (o Ctrl + Alt + J para el menú).', 'Fertig! Text in einem Programm markieren und Strg + Alt + K drücken (oder Strg + Alt + J für das Menü).', 'C''est prêt ! Sélectionnez un texte dans un programme et appuyez sur Ctrl + Alt + K (ou Ctrl + Alt + J pour le menu).'),
  @('Para o Chrome:', 'Para Chrome:', 'Für Chrome:', 'Pour Chrome :'),
  @('  1. Abra chrome://extensions e ligue o "Modo do desenvolvedor".', '  1. Abre chrome://extensions y activa el "Modo de desarrollador".', '  1. Öffne chrome://extensions und schalte den "Entwicklermodus" ein.', '  1. Ouvrez chrome://extensions et activez le "Mode développeur".'),
  @('  2. Clique em "Carregar sem compactação" e cole o caminho da pasta (já copiado, Ctrl+V): {0}', '  2. Haz clic en "Cargar descomprimida" y pega la ruta de la carpeta (ya copiada, Ctrl+V): {0}', '  2. Klicke auf "Entpackte Erweiterung laden" und füge den Ordnerpfad ein (schon kopiert, Strg+V): {0}', '  2. Cliquez sur "Charger l''extension non empaquetée" et collez le chemin du dossier (déjà copié, Ctrl+V) : {0}'),
  @('  3. Clique na arara, abra as opções, escolha a IA, cole a chave e clique em Testar conexão.', '  3. Haz clic en el guacamayo, abre las opciones, elige la IA, pega la clave y haz clic en Probar conexión.', '  3. Klicke auf den Ara, öffne die Einstellungen, wähle die KI, füge den Schlüssel ein und klicke auf Verbindung testen.', '  3. Cliquez sur l''ara, ouvrez les options, choisissez l''IA, collez la clé et cliquez sur Tester la connexion.'),
  @('  (A pasta dist ainda não existe: rode "npm install" e "npm run build" dentro de chrome-extensao.)', '  (La carpeta dist aún no existe: ejecuta "npm install" y "npm run build" dentro de chrome-extensao.)', '  (Der Ordner dist fehlt noch: Führe "npm install" und "npm run build" in chrome-extensao aus.)', '  (Le dossier dist n''existe pas encore : lancez "npm install" et "npm run build" dans chrome-extensao.)')
)) { $TRAD3[$par[0]] = [string[]]$par[1..3] }
