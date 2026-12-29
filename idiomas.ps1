# Idiomas da Fixa no Windows (usado por revisor.ps1, configurar-atalhos.ps1 e instalar.ps1).
# - Interface: português ou inglês. O texto em português é a chave; $TRAD guarda o inglês. {0}, {1}... são trocados pelos valores.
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
$script:IdiomaEN = (Get-UICulture).Name -notlike 'pt*'
function Set-IdiomaInterface($cfg) {
  $pref = "$($cfg.idiomaInterface)"
  $script:IdiomaEN = if ($pref -eq 'en') { $true } elseif ($pref -eq 'pt') { $false } else { (Get-UICulture).Name -notlike 'pt*' }
}
function T([string]$pt) {
  $s = if ($script:IdiomaEN -and $TRAD.ContainsKey($pt)) { $TRAD[$pt] } else { $pt }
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
  @('Grátis e 100% local: o texto não sai do computador. Instale em ollama.com e rode: ollama pull gemma3:4b', 'Free and 100% local: the text never leaves your computer. Install from ollama.com and run: ollama pull gemma3:4b'),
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
  @('  2. Clique em "Carregar sem compactação" e escolha a pasta: {0}', '  2. Click "Load unpacked" and choose the folder: {0}'),
  @('  3. Clique na arara, abra as opções, escolha a IA, cole a chave e clique em Testar conexão.', '  3. Click the macaw, open the options, choose the AI, paste the key and click Test connection.'),
  @('  (A pasta dist ainda não existe: rode "npm install" e "npm run build" dentro de chrome-extensao.)', "  (The dist folder doesn't exist yet: run ""npm install"" and ""npm run build"" inside chrome-extensao.)")
)) { $TRAD[$par[0]] = $par[1] }
