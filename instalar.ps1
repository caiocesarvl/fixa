# Instala a Fixa no Windows: guarda a chave, cria os atalhos no menu Iniciar,
# faz a Fixa abrir junto com o Windows e já deixa ela rodando.
# Para desinstalar:  powershell -ExecutionPolicy Bypass -File instalar.ps1 -Remover
param([switch]$Remover)
$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot
. (Join-Path $dir 'idiomas.ps1')   # mensagens em português ou inglês, conforme o Windows
$sh = New-Object -ComObject WScript.Shell
$inicializar = [Environment]::GetFolderPath('Startup')
$programas = Join-Path ([Environment]::GetFolderPath('Programs')) 'Fixa'
$lnkInicio = Join-Path $inicializar 'Fixa.lnk'
# Atalhos do nome antigo (Revisor): vão para a Lixeira quando você instala ou remove.
$antigos = @((Join-Path $inicializar 'Revisor.lnk'), (Join-Path ([Environment]::GetFolderPath('Programs')) 'Revisor')) | Where-Object { Test-Path $_ }
function Move-Lixeira($caminho) {
  Add-Type -AssemblyName Microsoft.VisualBasic
  if (Test-Path $caminho -PathType Container) { [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteDirectory($caminho, 'OnlyErrorDialogs', 'SendToRecycleBin') }
  else { [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile($caminho, 'OnlyErrorDialogs', 'SendToRecycleBin') }
}

function Stop-Revisor {
  Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" |
    Where-Object { $_.CommandLine -match 'revisor\.ps1' -and $_.CommandLine -match '-Modo residente' } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
}

if ($Remover) {
  Stop-Revisor
  Remove-Item $lnkInicio, $programas -Recurse -Force -ErrorAction SilentlyContinue
  foreach ($a in $antigos) { Move-Lixeira $a }
  & (Join-Path $dir 'ponte\registrar-ponte.ps1') -Remover
  Write-Host (T 'Fixa removida da inicialização e do menu Iniciar. A pasta e a chave continuam aqui; apague a pasta se quiser.')
  Write-Host (T 'No Chrome, remova a extensão em chrome://extensions.')
  return
}

Write-Host "`n$(T '== Instalando a Fixa ==')`n"

# 1. IA e chave: escolhidas na janela "Fixa - configurar", aberta no fim
$temChave = [bool](Get-ChildItem $dir -Filter 'chave*.dat' -ErrorAction SilentlyContinue)
Write-Host $(if ($temChave) { T '1. IA: já configurada.' } else { T '1. IA: você escolhe no fim (Gemini, Claude, OpenAI, Mistral ou local).' })

# 2. arquivos de configuração
if (-not (Test-Path (Join-Path $dir 'config.json'))) { Copy-Item (Join-Path $dir 'config.exemplo.json') (Join-Path $dir 'config.json') }
if (-not (Test-Path (Join-Path $dir 'atalhos.json'))) {
  [IO.File]::WriteAllText((Join-Path $dir 'atalhos.json'), '{ "corrigir": "17;18;75", "menu": "17;18;74" }', (New-Object Text.UTF8Encoding $false))
}
Write-Host (T '2. Configurações: ok.')

# 3. atalhos do menu Iniciar e inicialização com o Windows
foreach ($a in $antigos) { Move-Lixeira $a }
New-Item -ItemType Directory -Force $programas | Out-Null
function New-Lnk($onde, $alvo, $argumentos, $descricao) {
  $l = $sh.CreateShortcut($onde)
  $l.TargetPath = $alvo; $l.Arguments = $argumentos; $l.WorkingDirectory = $dir; $l.Description = $descricao
  $l.IconLocation = (Join-Path $dir 'revisor.ico'); $l.Save()
}
$wscript = Join-Path $env:WINDIR 'System32\wscript.exe'
New-Lnk $lnkInicio $wscript "`"$dir\revisor.vbs`"" 'Fixa: corrige textos com o Gemini'
New-Lnk (Join-Path $programas 'Fixa.lnk') $wscript "`"$dir\revisor.vbs`"" 'Abrir a Fixa'
New-Lnk (Join-Path $programas 'Fixa - configurar.lnk') $wscript "`"$dir\Configurar atalhos.vbs`"" 'Atalhos e estilo da Fixa'
Write-Host (T '3. Abre junto com o Windows e está no menu Iniciar.')
& (Join-Path $dir 'ponte\registrar-ponte.ps1')

# 4. (re)abre agora
Stop-Revisor; Start-Sleep -Milliseconds 600
Start-Process $wscript -ArgumentList "`"$dir\revisor.vbs`""
$ok = $false; $m = $null
for ($i = 0; $i -lt 20 -and -not $ok; $i++) { Start-Sleep -Milliseconds 500; $ok = [System.Threading.Mutex]::TryOpenExisting('Global\RevisorResidente', [ref]$m) }
if ($m) { $m.Dispose() }
if ($ok) { Write-Host (T '4. Fixa aberta: veja a arara perto do relógio (pode estar na setinha ^).') }
else { Write-Host (T '4. A Fixa não abriu. Veja o arquivo revisor.log.') -ForegroundColor Yellow }

if (-not $temChave) {
  Write-Host "`n$(T 'Abrindo a janela Fixa - configurar: escolha a IA e cole a chave.')" -ForegroundColor Cyan
  Start-Process $wscript -ArgumentList "`"$dir\Configurar atalhos.vbs`""
}
Write-Host "`n$(T 'Pronto! Selecione um texto em qualquer programa e aperte Ctrl + Alt + K (ou Ctrl + Alt + J para o menu).')"
$dist = Join-Path $dir 'chrome-extensao\dist'
try { Set-Clipboard -Value $dist } catch {}
Write-Host "`n$(T 'Para o Chrome:')"
Write-Host (T '  1. Abra chrome://extensions e ligue o "Modo do desenvolvedor".')
Write-Host (T '  2. Clique em "Carregar sem compactação" e cole o caminho da pasta (já copiado, Ctrl+V): {0}' $dist)
Write-Host (T '  3. Clique na arara, abra as opções, escolha a IA, cole a chave e clique em Testar conexão.')
if (-not (Test-Path $dist)) { Write-Host (T '  (A pasta dist ainda não existe: rode "npm install" e "npm run build" dentro de chrome-extensao.)') -ForegroundColor Yellow }
