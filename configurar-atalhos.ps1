# Janela para escolher os atalhos da Fixa no Windows, o seu jeito de escrever e a IA que corrige.
# Ao salvar, reinicia a Fixa (ícone perto do relógio) para valer na hora.
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()
$dir = $PSScriptRoot
$arqAtalhos = Join-Path $dir 'atalhos.json'
$arqConfig = Join-Path $dir 'config.json'
$PADRAO = @{ corrigir = '17;18;75'; menu = '17;18;74' }
$atual = $PADRAO.Clone()
if (Test-Path $arqAtalhos) { try { $j = Get-Content $arqAtalhos -Raw | ConvertFrom-Json; if ($j.corrigir) { $atual.corrigir = $j.corrigir }; if ($j.menu) { $atual.menu = $j.menu } } catch {} }
$cfg = Get-Content $arqConfig -Raw -Encoding UTF8 | ConvertFrom-Json
. (Join-Path $dir 'idiomas.ps1')   # textos em português ou inglês, e os idiomas da tradução
Set-IdiomaInterface $cfg

$nomesMod = @{ 17 = 'Ctrl'; 18 = 'Alt'; 16 = 'Shift'; 91 = 'Win' }
function Get-Nome([string]$codigos) {
  (($codigos -split ';') | ForEach-Object {
    $c = [int]$_
    if ($nomesMod.ContainsKey($c)) { $nomesMod[$c] } else { ([System.Windows.Forms.Keys]$c).ToString() -replace '^D(\d)$', '$1' }
  }) -join ' + '
}

function Restart-Revisor {
  Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" |
    Where-Object { $_.CommandLine -match 'revisor\.ps1' -and $_.CommandLine -match '-Modo residente' } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 600
  Start-Process wscript.exe -ArgumentList "`"$dir\revisor.vbs`""
}

$fonte = New-Object System.Drawing.Font('Segoe UI', 10)
$cinza = [System.Drawing.Color]::DimGray
$fundoCampo = [System.Drawing.Color]::FromArgb(244, 246, 251)
$f = New-Object System.Windows.Forms.Form
$f.Text = 'Fixa - configurar'; $f.StartPosition = 'CenterScreen'; $f.FormBorderStyle = 'FixedDialog'; $f.MaximizeBox = $false
$f.ClientSize = New-Object System.Drawing.Size(460, 752); $f.BackColor = [System.Drawing.Color]::White; $f.Font = $fonte
$ico = Join-Path $dir 'revisor.ico'
if (Test-Path $ico) { $f.Icon = New-Object System.Drawing.Icon($ico) }

$tit = New-Object System.Windows.Forms.Label
$tit.Text = T 'Configurar a Fixa'; $tit.Font = New-Object System.Drawing.Font('Segoe UI Semibold', 14); $tit.AutoSize = $true; $tit.Location = '20,16'
$sub = New-Object System.Windows.Forms.Label
$sub.Text = T 'Clique na caixa e aperte a combinação que quiser (ex.: Ctrl + Alt + K).'; $sub.ForeColor = $cinza; $sub.AutoSize = $true; $sub.Location = '22,50'
$f.Controls.AddRange(@($tit, $sub))

$script:escolhido = @{ corrigir = $atual.corrigir; menu = $atual.menu }
function Nova-Caixa($rotulo, $chave, $y) {
  $l = New-Object System.Windows.Forms.Label
  $l.Text = $rotulo; $l.AutoSize = $true; $l.Location = New-Object System.Drawing.Point(22, $y)
  $t = New-Object System.Windows.Forms.TextBox
  $t.ReadOnly = $true; $t.BackColor = $fundoCampo; $t.TextAlign = 'Center'; $t.Cursor = 'Hand'
  $t.Font = New-Object System.Drawing.Font('Segoe UI Semibold', 12); $t.Size = '416,32'; $t.Location = New-Object System.Drawing.Point(22, ($y + 24))
  $t.Text = Get-Nome $script:escolhido[$chave]; $t.Tag = $chave
  $t.Add_Enter({ $this.BackColor = [System.Drawing.Color]::FromArgb(232, 239, 254); $this.Text = T 'Aperte a combinação…' })
  $t.Add_Leave({ $this.BackColor = $fundoCampo; $this.Text = Get-Nome $script:escolhido[$this.Tag] })
  $t.Add_KeyDown({
    param($s, $e)
    $e.SuppressKeyPress = $true; $e.Handled = $true
    $k = [int]$e.KeyCode
    if ($k -in 16, 17, 18, 91, 92) { return }   # ainda só as teclas especiais
    if (-not (($k -ge 65 -and $k -le 90) -or ($k -ge 48 -and $k -le 57) -or ($k -ge 112 -and $k -le 123))) {
      $msg.ForeColor = [System.Drawing.Color]::Firebrick; $msg.Text = T 'Use uma letra, um número ou F1 a F12 junto com as teclas especiais.'; return
    }
    $mods = @(); if ($e.Control) { $mods += 17 }; if ($e.Alt) { $mods += 18 }; if ($e.Shift) { $mods += 16 }
    if ($mods.Count -lt 2) { $msg.ForeColor = [System.Drawing.Color]::Firebrick; $msg.Text = T 'Use pelo menos duas teclas especiais (ex.: Ctrl + Alt), para não atrapalhar outros programas.'; return }
    $codigos = (@($mods) + $k) -join ';'
    $outro = if ($s.Tag -eq 'corrigir') { 'menu' } else { 'corrigir' }
    if ($codigos -eq $script:escolhido[$outro]) { $msg.ForeColor = [System.Drawing.Color]::Firebrick; $msg.Text = T 'Essa combinação já está no outro atalho.'; return }
    $script:escolhido[$s.Tag] = $codigos; $s.Text = Get-Nome $codigos
    $msg.ForeColor = $cinza; $msg.Text = T 'Clique em Salvar para usar a nova combinação.'
  })
  $f.Controls.AddRange(@($l, $t))
}
Nova-Caixa (T 'Corrigir o texto selecionado') 'corrigir' 84
Nova-Caixa (T 'Abrir o menu (formal, curto, simples, traduzir)') 'menu' 150

$lEst = New-Object System.Windows.Forms.Label
$lEst.Text = T 'Seu jeito de escrever (a Fixa segue sempre)'; $lEst.AutoSize = $true; $lEst.Location = '22,216'
$est = New-Object System.Windows.Forms.TextBox
$est.Multiline = $true; $est.ScrollBars = 'Vertical'; $est.MaxLength = 600; $est.BackColor = $fundoCampo
$est.Size = '416,70'; $est.Location = '22,240'; $est.Text = "$($cfg.estilo)"
$dica = New-Object System.Windows.Forms.Label
$dica.Text = T 'Ex.: uso "você", nunca "tu". Frases curtas. (Fica igual no Chrome.)'; $dica.ForeColor = $cinza; $dica.AutoSize = $true; $dica.Location = '22,314'
$f.Controls.AddRange(@($lEst, $est, $dica))

# ---------- IA que corrige ----------
$PROV = [ordered]@{
  gemini    = @{ nome = 'Gemini (Google)';               exige = $true;  endereco = 'https://generativelanguage.googleapis.com'; modelo = 'gemini-flash-lite-latest'; ajuda = 'Faixa grátis (aistudio.google.com). Na faixa grátis o Google pode usar os textos.' }
  ollama    = @{ nome = 'Ollama (no seu computador)';    exige = $false; endereco = 'http://localhost:11434/v1'; modelo = 'gemma4:e4b'; local = $true; ajuda = 'Grátis e 100% local: o texto não sai do computador. Instale em ollama.com e rode: ollama pull gemma4:e4b' }
  lmstudio  = @{ nome = 'LM Studio (no seu computador)'; exige = $false; endereco = 'http://localhost:1234/v1';  modelo = '';          local = $true; ajuda = 'Grátis e 100% local. Carregue um modelo no LM Studio e ligue o servidor local (aba Developer).' }
  openai    = @{ nome = 'OpenAI';                        exige = $true;  endereco = 'https://api.openai.com/v1'; modelo = 'gpt-5-mini'; ajuda = 'Pago por uso. Pela API, não usa os textos para treinar. Chave em platform.openai.com.' }
  mistral   = @{ nome = 'Mistral (Europa)';              exige = $true;  endereco = 'https://api.mistral.ai/v1'; modelo = 'mistral-small-latest'; ajuda = 'Empresa europeia. Na API paga, não usa os textos para treinar. Chave em console.mistral.ai.' }
  anthropic = @{ nome = 'Claude (Anthropic)';            exige = $true;  endereco = 'https://api.anthropic.com'; modelo = 'claude-haiku-5-5'; ajuda = 'Pago por uso. Haiku: barato e rápido; Sonnet e Opus: melhores e mais caros. Não usa os textos da API para treinar.' }
  compat    = @{ nome = 'Outro compatível com OpenAI';   exige = $false; endereco = '';                          modelo = '';          ajuda = 'Qualquer servidor que fale a API da OpenAI. Informe o endereço terminado em /v1. Chave opcional.' }
}
foreach ($k in @($PROV.Keys)) { $PROV[$k].nome = T $PROV[$k].nome; $PROV[$k].ajuda = T $PROV[$k].ajuda }
function Get-ArqChave([string]$id) { if ($id -eq 'gemini') { Join-Path $dir 'chave.dat' } else { Join-Path $dir "chave-$id.dat" } }
$script:provSalvos = @{}
if ($cfg.provedores) { foreach ($pp in $cfg.provedores.PSObject.Properties) { $script:provSalvos[$pp.Name] = @{ modelo = "$($pp.Value.modelo)"; endereco = "$($pp.Value.endereco)" } } }
if (-not $script:provSalvos.gemini -and $cfg.modelo) { $script:provSalvos.gemini = @{ modelo = "$($cfg.modelo)"; endereco = '' } }

$lIA = New-Object System.Windows.Forms.Label
$lIA.Text = T 'IA que corrige'; $lIA.Font = New-Object System.Drawing.Font('Segoe UI Semibold', 11); $lIA.AutoSize = $true; $lIA.Location = '20,346'
$lProv = New-Object System.Windows.Forms.Label; $lProv.Text = T 'Provedor'; $lProv.AutoSize = $true; $lProv.Location = '22,376'
$lMod = New-Object System.Windows.Forms.Label; $lMod.Text = T 'Modelo'; $lMod.AutoSize = $true; $lMod.Location = '242,376'
$cbProv = New-Object System.Windows.Forms.ComboBox; $cbProv.DropDownStyle = 'DropDownList'; $cbProv.Size = '210,28'; $cbProv.Location = '22,398'
foreach ($k in $PROV.Keys) { [void]$cbProv.Items.Add($PROV[$k].nome) }
$tMod = New-Object System.Windows.Forms.TextBox; $tMod.Size = '196,28'; $tMod.Location = '242,398'; $tMod.BackColor = $fundoCampo
$lChave = New-Object System.Windows.Forms.Label; $lChave.AutoSize = $true; $lChave.Location = '22,434'
$tChave = New-Object System.Windows.Forms.TextBox; $tChave.UseSystemPasswordChar = $true; $tChave.Size = '300,28'; $tChave.Location = '22,456'; $tChave.BackColor = $fundoCampo
$lEnd = New-Object System.Windows.Forms.Label; $lEnd.Text = T 'Endereço do servidor'; $lEnd.AutoSize = $true; $lEnd.Location = '22,434'
$tEnd = New-Object System.Windows.Forms.TextBox; $tEnd.Size = '416,28'; $tEnd.Location = '22,456'; $tEnd.BackColor = $fundoCampo
$ajuda = New-Object System.Windows.Forms.Label; $ajuda.AutoSize = $false; $ajuda.Size = '416,40'; $ajuda.Location = '22,490'; $ajuda.ForeColor = $cinza
$f.Controls.AddRange(@($lIA, $lProv, $lMod, $cbProv, $tMod, $lChave, $tChave, $lEnd, $tEnd, $ajuda))

function Get-IdAtual { @($PROV.Keys)[$cbProv.SelectedIndex] }
function Show-Provedor {
  $id = Get-IdAtual; $p = $PROV[$id]; $s = $script:provSalvos[$id]
  $tMod.Text = if ($s -and $s.modelo) { $s.modelo } else { $p.modelo }
  $tEnd.Text = if ($s -and $s.endereco) { $s.endereco } else { $p.endereco }
  $mostrarEnd = [bool]($p.local -or $id -eq 'compat')
  $mostrarChave = -not $p.local
  # endereço e chave dividem a mesma linha: no "compat" mostra os dois, um embaixo do outro
  $lEnd.Visible = $tEnd.Visible = $mostrarEnd
  $lChave.Visible = $tChave.Visible = $mostrarChave
  if ($mostrarEnd -and $mostrarChave) { $lChave.Top = 490; $tChave.Top = 512; $ajuda.Top = 546 } else { $lChave.Top = 434; $tChave.Top = 456; $ajuda.Top = 490 }
  $temChave = Test-Path (Get-ArqChave $id)
  $lChave.Text = (T 'Chave da API') + $(if (-not $p.exige) { T ' (opcional)' }) + $(if ($temChave) { T '  ✓ salva (cole outra só para trocar)' } else { '' })
  $tChave.Text = ''
  $ajuda.Text = $p.ajuda
}
$cbProv.Add_SelectedIndexChanged({ Show-Provedor })
$idInicial = if ($cfg.provedor -and $PROV.Contains("$($cfg.provedor)")) { "$($cfg.provedor)" } else { 'gemini' }
$cbProv.SelectedIndex = [array]::IndexOf(@($PROV.Keys), $idInicial)
# ---------- idiomas (iguais no Chrome, pela ponte) ----------
$idsIdioma = @($IDIOMAS.Keys)
function Novo-Combo($rotulo, $x) {
  $l = New-Object System.Windows.Forms.Label; $l.Text = $rotulo; $l.AutoSize = $true; $l.Location = New-Object System.Drawing.Point($x, 596)
  $c = New-Object System.Windows.Forms.ComboBox; $c.DropDownStyle = 'DropDownList'; $c.Size = '132,28'; $c.Location = New-Object System.Drawing.Point($x, 618)
  $f.Controls.AddRange(@($l, $c)); $c
}
$cbInterface = Novo-Combo (T 'Idioma da Fixa') 22
foreach ($o in @((T 'Automático (do Windows)'), 'Português', 'English', 'Español', 'Deutsch', 'Français')) { [void]$cbInterface.Items.Add($o) }
$cbInterface.SelectedIndex = [Math]::Max(0, [array]::IndexOf(@('auto', 'pt', 'en', 'es', 'de', 'fr'), "$($cfg.idiomaInterface)"))
$cbMeu = Novo-Combo (T 'Meu idioma') 164
$cbPara = Novo-Combo (T 'Traduzir para') 306
foreach ($c in @($cbMeu, $cbPara)) { foreach ($k in $idsIdioma) { [void]$c.Items.Add($IDIOMAS[$k][0]) } }
$parAtual = Get-IdiomasTraducao $cfg
$cbMeu.SelectedIndex = [array]::IndexOf($idsIdioma, $parAtual.meu); $cbPara.SelectedIndex = [array]::IndexOf($idsIdioma, $parAtual.para)

$msg = New-Object System.Windows.Forms.Label
$msg.AutoSize = $false; $msg.Size = '416,40'; $msg.Location = '22,656'; $msg.ForeColor = $cinza
$msg.Text = T 'Os atalhos funcionam em qualquer programa enquanto a Fixa estiver aberta (ícone da arara perto do relógio).'
$f.Controls.Add($msg)

function Novo-Botao($texto, $x, $principal) {
  $b = New-Object System.Windows.Forms.Button
  $b.Text = $texto; $b.Size = '132,36'; $b.Location = New-Object System.Drawing.Point($x, 704); $b.FlatStyle = 'Flat'
  # todos os botões no mesmo azul
  $b.BackColor = [System.Drawing.Color]::FromArgb(36, 99, 214); $b.ForeColor = [System.Drawing.Color]::White; $b.FlatAppearance.BorderSize = 0
  $f.Controls.Add($b); $b
}
$bPadrao = Novo-Botao (T 'Atalhos padrão') 22 $false
$bFechar = Novo-Botao (T 'Fechar') 164 $false
$bSalvar = Novo-Botao (T 'Salvar') 306 $true

$bPadrao.Add_Click({
  $script:escolhido = $PADRAO.Clone()
  foreach ($c in $f.Controls) { if ($c -is [System.Windows.Forms.TextBox] -and $c.Tag) { $c.Text = Get-Nome $script:escolhido[$c.Tag] } }
  $msg.ForeColor = $cinza; $msg.Text = T 'Padrão: Ctrl + Alt + K e Ctrl + Alt + J. Clique em Salvar.'
})
$bFechar.Add_Click({ $f.Close() })
$bSalvar.Add_Click({
  try {
    $utf8 = New-Object Text.UTF8Encoding $false
    [IO.File]::WriteAllText($arqAtalhos, (@{ corrigir = $script:escolhido.corrigir; menu = $script:escolhido.menu } | ConvertTo-Json), $utf8)
    $c = Get-Content $arqConfig -Raw -Encoding UTF8 | ConvertFrom-Json
    $novosIdiomas = [ordered]@{ idiomaInterface = @('auto', 'pt', 'en', 'es', 'de', 'fr')[$cbInterface.SelectedIndex]; meuIdioma = $idsIdioma[$cbMeu.SelectedIndex]; traduzirPara = $idsIdioma[$cbPara.SelectedIndex] }
    $mudou = "$($c.estilo)" -ne $est.Text.Trim()
    foreach ($k in $novosIdiomas.Keys) { if ("$($c.$k)" -ne $novosIdiomas[$k]) { $mudou = $true } }
    if ($mudou) {
      $c | Add-Member -NotePropertyName estilo -NotePropertyValue $est.Text.Trim() -Force
      foreach ($k in $novosIdiomas.Keys) { $c | Add-Member -NotePropertyName $k -NotePropertyValue $novosIdiomas[$k] -Force }
      # o Chrome compara esta hora com a dele para saber quais são os mais novos (pela ponte)
      $c | Add-Member -NotePropertyName compartilhadoEm -NotePropertyValue ([DateTimeOffset]::Now.ToUnixTimeMilliseconds()) -Force
    }
    # provedor, modelo e endereço
    $id = Get-IdAtual
    $script:provSalvos[$id] = @{ modelo = $tMod.Text.Trim(); endereco = $(if ($tEnd.Visible) { $tEnd.Text.Trim() } else { '' }) }
    $c | Add-Member -NotePropertyName provedor -NotePropertyValue $id -Force
    $c | Add-Member -NotePropertyName provedores -NotePropertyValue ([pscustomobject]$script:provSalvos) -Force
    if ($id -eq 'gemini' -and $tMod.Text.Trim()) { $c | Add-Member -NotePropertyName modelo -NotePropertyValue $tMod.Text.Trim() -Force }
    # chave: só se você colou uma nova. Fica criptografada para o seu usuário do Windows (DPAPI).
    if ($tChave.Visible -and $tChave.Text.Trim()) {
      $sec = ConvertTo-SecureString $tChave.Text.Trim() -AsPlainText -Force
      $sec | ConvertFrom-SecureString | Set-Content -Path (Get-ArqChave $id) -Encoding ASCII
      $tChave.Text = ''; $sec.Dispose()
    }
    if ($PROV[$id].exige -and -not (Test-Path (Get-ArqChave $id))) { throw (T 'falta colar a chave do {0}.' $PROV[$id].nome) }
    [IO.File]::WriteAllText($arqConfig, ($c | ConvertTo-Json -Depth 6), $utf8)
    Restart-Revisor
    $msg.ForeColor = [System.Drawing.Color]::SeaGreen
    $msg.Text = T 'Salvo ✓  {0}  |  Corrigir: {1}  |  Menu: {2}' $PROV[(Get-IdAtual)].nome (Get-Nome $script:escolhido.corrigir) (Get-Nome $script:escolhido.menu); Show-Provedor
  } catch {
    $msg.ForeColor = [System.Drawing.Color]::Firebrick; $msg.Text = T 'Não deu para salvar: {0}' $_.Exception.Message
  }
})
$f.Add_Shown({ $bFechar.Focus() })
[void]$f.ShowDialog()
