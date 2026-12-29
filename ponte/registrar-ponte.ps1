# Liga a ponte que deixa a extensão do Chrome ver quantas correções o Windows fez hoje.
# Grava só uma entrada em HKCU\Software\Google\Chrome\NativeMessagingHosts (não precisa de administrador).
# Para desligar:  powershell -ExecutionPolicy Bypass -File registrar-ponte.ps1 -Remover
param([switch]$Remover)
$ErrorActionPreference = 'Stop'
$chave = 'HKCU:\Software\Google\Chrome\NativeMessagingHosts\br.revisor.uso'

if ($Remover) {
  Remove-Item $chave -Force -ErrorAction SilentlyContinue
  Write-Host 'Ponte do Chrome desligada.'
  return
}

# A identidade de uma extensão "carregada sem compactação" vem do caminho da pasta dela.
$dist = Join-Path (Split-Path $PSScriptRoot -Parent) 'chrome-extensao\dist'
$sha = [Security.Cryptography.SHA256]::Create()
$origens = foreach ($p in @($dist, ($dist.Substring(0, 1).ToLower() + $dist.Substring(1))) | Select-Object -Unique) {
  $h = $sha.ComputeHash([Text.Encoding]::Unicode.GetBytes($p))
  $id = -join ((-join ($h[0..15] | ForEach-Object { '{0:x2}' -f $_ })).ToCharArray() | ForEach-Object { [char](97 + [Convert]::ToInt32([string]$_, 16)) })
  "chrome-extension://$id/"
}

$manifesto = [ordered]@{
  name = 'br.revisor.uso'
  description = 'Fixa: conta as correções feitas no Windows'
  path = 'ponte.bat'
  type = 'stdio'
  allowed_origins = @($origens)
}
$arq = Join-Path $PSScriptRoot 'br.revisor.uso.json'
[IO.File]::WriteAllText($arq, ($manifesto | ConvertTo-Json -Depth 4), (New-Object Text.UTF8Encoding $false))

New-Item -Path $chave -Force | Out-Null
Set-Item -Path $chave -Value $arq
Write-Host "Ponte do Chrome ligada ($($origens.Count) identidade(s) da extensão)."
