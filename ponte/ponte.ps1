# Ponte entre o Chrome e a Fixa do Windows (native messaging).
# O Chrome pode pedir só estas coisas:
#   "uso"          -> quantas correções o Windows fez hoje e quais são os atalhos do Windows;
#   "configurar"   -> abrir a janela "Fixa - configurar";
#   "config"       -> o seu jeito de escrever, as palavras protegidas e os idiomas do Windows;
#   "salvarConfig" -> gravar esses no config.json, para ficarem iguais no Chrome e no Windows;
#   "semana"       -> quantos erros de cada tipo o Windows corrigiu na semana (só contagens); pode apagar ou desligar;
#   "mouse"        -> quais programas de mouse estão instalados (Logi Options+, G HUB, Redragon);
#   "abrirMouse"   -> abrir um deles (só esses três, pelo atalho do menu Iniciar).
# Nunca lê nem envia textos revisados, chaves ou outros arquivos.
$ErrorActionPreference = 'Stop'
$pasta = Split-Path $PSScriptRoot -Parent

$entrada = [Console]::OpenStandardInput()
$pedido = $null
$tam = New-Object byte[] 4
if ($entrada.Read($tam, 0, 4) -eq 4) {
  $n = [BitConverter]::ToInt32($tam, 0)
  $resto = New-Object byte[] $n; $lido = 0
  while ($lido -lt $n) { $r = $entrada.Read($resto, $lido, $n - $lido); if ($r -le 0) { break }; $lido += $r }
  try { $pedido = [Text.Encoding]::UTF8.GetString($resto, 0, $lido) | ConvertFrom-Json } catch {}
}

function Get-NomeAtalho([string]$codigos) {
  $mods = @{ '17' = 'Ctrl'; '18' = 'Alt'; '16' = 'Shift'; '91' = 'Win' }
  (($codigos -split ';') | ForEach-Object {
    $c = [int]$_
    if ($mods.ContainsKey("$c")) { $mods["$c"] }
    elseif ($c -ge 112 -and $c -le 123) { "F$($c - 111)" }
    else { [string][char]$c }
  }) -join ' + '
}

# Programas de mouse: procura os atalhos no menu Iniciar (do computador e do usuário).
function Get-ProgramasMouse {
  $pastas = @("$env:ProgramData\Microsoft\Windows\Start Menu\Programs", "$env:APPDATA\Microsoft\Windows\Start Menu\Programs") | Where-Object { Test-Path $_ }
  $nomes = [ordered]@{ logi = '^Logi Options'; ghub = 'G HUB'; redragon = 'Redragon' }
  $lnks = @(Get-ChildItem $pastas -Recurse -Filter *.lnk -ErrorAction SilentlyContinue | Where-Object { $_.Name -notmatch '(?i)uninstall|desinstal|manual|help' })
  $achados = [ordered]@{}
  foreach ($id in $nomes.Keys) { $l = $lnks | Where-Object { $_.BaseName -match $nomes[$id] } | Select-Object -First 1; if ($l) { $achados[$id] = $l.FullName } }
  $achados
}

$arqConfig = Join-Path $pasta 'config.json'
if ($pedido.pedir -eq 'mouse') {
  $m = Get-ProgramasMouse
  $resposta = @{ logi = [bool]$m.logi; ghub = [bool]$m.ghub; redragon = [bool]$m.redragon }
} elseif ($pedido.pedir -eq 'abrirMouse') {
  $m = Get-ProgramasMouse
  $id = "$($pedido.programa)"
  if ($id -in 'logi', 'ghub', 'redragon' -and $m[$id]) { Start-Process $m[$id]; $resposta = @{ ok = $true } } else { $resposta = @{ ok = $false } }
} elseif ($pedido.pedir -eq 'semana') {
  $arqSemana = Join-Path $pasta 'estatisticas.json'
  if ($pedido.contar -is [bool]) { [IO.File]::WriteAllText($arqSemana, $(if ($pedido.contar) { '{}' } else { '{"desligado":true}' }), (New-Object Text.UTF8Encoding $false)) }
  $resposta = @{ total = 0 }
  try { if (Test-Path $arqSemana) { $e = Get-Content $arqSemana -Raw -Encoding UTF8 | ConvertFrom-Json; if ($e.semana) { $resposta = @{ semana = "$($e.semana)"; total = [int]$e.total; tipos = $e.tipos; anterior = $e.anterior } } } } catch {}
} elseif ($pedido.pedir -eq 'configurar') {
  Start-Process "$env:WINDIR\System32\wscript.exe" -ArgumentList "`"$pasta\Configurar atalhos.vbs`""
  $resposta = @{ ok = $true }
} elseif ($pedido.pedir -eq 'config') {
  $c = Get-Content $arqConfig -Raw -Encoding UTF8 | ConvertFrom-Json
  $resposta = @{ estilo = "$($c.estilo)"; protegidas = @($c.palavrasProtegidas | Where-Object { $_ }); em = [int64]$(if ($c.compartilhadoEm) { $c.compartilhadoEm } else { 0 })
    idiomaInterface = "$($c.idiomaInterface)"; meuIdioma = "$($c.meuIdioma)"; traduzirPara = "$($c.traduzirPara)"; reservaLocal = ($c.reservaLocal -ne $false) }
} elseif ($pedido.pedir -eq 'salvarConfig') {
  # Só aceita texto curto: estilo até 600 caracteres, até 200 palavras de até 60 caracteres.
  $estilo = "$($pedido.estilo)"; if ($estilo.Length -gt 600) { $estilo = $estilo.Substring(0, 600) }
  $prot = @($pedido.protegidas | ForEach-Object { "$_".Trim() } | Where-Object { $_ -and $_.Length -le 60 } | Select-Object -First 200)
  $c = Get-Content $arqConfig -Raw -Encoding UTF8 | ConvertFrom-Json
  $c | Add-Member -NotePropertyName estilo -NotePropertyValue $estilo -Force
  $c | Add-Member -NotePropertyName palavrasProtegidas -NotePropertyValue $prot -Force
  $c | Add-Member -NotePropertyName compartilhadoEm -NotePropertyValue ([int64]$pedido.em) -Force
  # idiomas: só códigos curtos (auto, pt, en, pt-BR, es...)
  foreach ($k in 'idiomaInterface', 'meuIdioma', 'traduzirPara') {
    $v = "$($pedido.$k)"
    if ($v -cmatch '^(auto|[a-z]{2}(-[A-Z]{2})?)?$') { $c | Add-Member -NotePropertyName $k -NotePropertyValue $v -Force }
  }
  if ($pedido.reservaLocal -is [bool]) { $c | Add-Member -NotePropertyName reservaLocal -NotePropertyValue $pedido.reservaLocal -Force }
  [IO.File]::WriteAllText($arqConfig, ($c | ConvertTo-Json -Depth 6), (New-Object Text.UTF8Encoding $false))
  $resposta = @{ ok = $true }
} else {
  $hoje = (Get-Date).ToString('yyyy-MM-dd')
  $total = 0
  try {
    $arq = Join-Path $pasta 'uso.json'
    if (Test-Path $arq) { $u = Get-Content $arq -Raw -Encoding UTF8 | ConvertFrom-Json; if ($u.dia -eq $hoje) { $total = [int]$u.n } }
  } catch {}
  $atalhos = @{ corrigir = '17;18;75'; menu = '17;18;74' }
  try {
    $a = Get-Content (Join-Path $pasta 'atalhos.json') -Raw | ConvertFrom-Json
    if ($a.corrigir) { $atalhos.corrigir = "$($a.corrigir)" }; if ($a.menu) { $atalhos.menu = "$($a.menu)" }
  } catch {}
  $resposta = @{ dia = $hoje; windows = $total; atalhos = @{ corrigir = (Get-NomeAtalho $atalhos.corrigir); menu = (Get-NomeAtalho $atalhos.menu) } }
}

$bytes = [Text.Encoding]::UTF8.GetBytes(($resposta | ConvertTo-Json -Compress -Depth 4))
$saida = [Console]::OpenStandardOutput()
$saida.Write([BitConverter]::GetBytes([int]$bytes.Length), 0, 4)
$saida.Write($bytes, 0, $bytes.Length)
$saida.Flush()
