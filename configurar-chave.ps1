# Guarda a chave da API do Gemini criptografada para o seu usuário do Windows (DPAPI).
# Só a sua conta do Windows, neste notebook, consegue ler o arquivo chave.dat.
$dir = $PSScriptRoot
Write-Host ''
Write-Host 'Cole a chave da API do Gemini (começa com AIza...) e aperte Enter.'
Write-Host 'Ela não aparece na tela enquanto você cola.'
$sec = Read-Host 'Chave' -AsSecureString
if ($sec.Length -lt 20) { Write-Host 'Chave vazia ou curta demais. Nada foi salvo.' -ForegroundColor Red; exit 1 }
$sec | ConvertFrom-SecureString | Set-Content -Path (Join-Path $dir 'chave.dat') -Encoding ASCII
Write-Host 'Chave salva em chave.dat (criptografada).' -ForegroundColor Green
Write-Host 'Teste: selecione um texto em qualquer programa e aperte Ctrl + Alt + K.'
Write-Host 'Para usar outra IA (Claude, OpenAI, Mistral ou local), abra Fixa - configurar no menu Iniciar.'
