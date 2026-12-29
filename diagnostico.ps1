# Testa a chave salva (chave.dat) em cada modelo do Gemini e mostra só o resultado e o tempo.
# A chave nunca aparece na tela.
$dir = $PSScriptRoot
Add-Type -AssemblyName System.Net.Http
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$arq = Join-Path $dir 'chave.dat'
if (-not (Test-Path $arq)) { 'Sem chave.dat: rode configurar-chave.ps1 primeiro.'; exit 1 }
$sec = Get-Content $arq | ConvertTo-SecureString
$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
try { $chave = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
$cli = New-Object System.Net.Http.HttpClient; $cli.Timeout = [TimeSpan]::FromSeconds(30)
$base = '"contents":[{"role":"user","parts":[{"text":"Corrija e responda só com o texto: Eu vai na praia amanha, se nao chover a gente se ve."}]}]'
$casos = @(
  @('gemini-flash-lite-latest', "{$base}"),
  @('gemini-flash-lite-latest', "{$base,`"generationConfig`":{`"thinkingConfig`":{`"thinkingLevel`":`"minimal`"}}}"),
  @('gemini-3.5-flash-lite', "{$base}"),
  @('gemini-3.5-flash-lite', "{$base,`"generationConfig`":{`"thinkingConfig`":{`"thinkingLevel`":`"minimal`"}}}"),
  @('gemini-flash-latest', "{$base,`"generationConfig`":{`"thinkingConfig`":{`"thinkingLevel`":`"minimal`"}}}")
)
foreach ($c in $casos) {
  $m = $c[0]; $json = $c[1]; $rot = if ($json -match 'minimal') { "$m (pensar: minimo)" } else { $m }
  $req = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::Post, "https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent")
  [void]$req.Headers.TryAddWithoutValidation('x-goog-api-key', $chave)
  $req.Content = New-Object System.Net.Http.StringContent($json, [Text.Encoding]::UTF8, 'application/json')
  $sw = [Diagnostics.Stopwatch]::StartNew()
  try {
    $resp = $cli.SendAsync($req).GetAwaiter().GetResult()
    $txt = [Text.Encoding]::UTF8.GetString($resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult())
    $d = $txt | ConvertFrom-Json
    $res = if ($resp.IsSuccessStatusCode) { 'OK -> ' + ((@($d.candidates)[0].content.parts | Where-Object { -not $_.thought } | ForEach-Object { $_.text }) -join '').Trim() } else { "HTTP $([int]$resp.StatusCode): $($d.error.message)" }
  } catch { $res = 'SEM RESPOSTA em 30 s' }
  "{0,-46} {1,5:N1} s  {2}" -f $rot, $sw.Elapsed.TotalSeconds, $res
}
