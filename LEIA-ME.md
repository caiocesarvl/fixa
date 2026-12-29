# Fixa

[English](README.md) · **Português** · [Español](README.es.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

**[Baixar o Fixa.zip](https://github.com/caiocesarvl/fixa/releases/latest)** · [Site e comparação com outros corretores](https://caiocesarvl.github.io/fixa/) · [Passo a passo com GIFs (Gemini e Ollama)](https://caiocesarvl.github.io/fixa/?lang=pt#instalar)

![Exemplo da Fixa corrigindo um texto no Chrome](https://caiocesarvl.github.io/fixa/exemplo-pt.gif)

![Windows: Ctrl + Alt + K](https://caiocesarvl.github.io/fixa/windows-pt.gif)

Corrige e reescreve textos com a IA que você escolher: **Gemini** (tem faixa grátis), **Claude**, **OpenAI**, **Mistral** ou um **modelo local** no seu computador (Ollama ou LM Studio). Os textos vão direto do seu computador para o provedor escolhido; não existe nenhum servidor da Fixa no meio.

São duas peças:
- **No Windows:** selecione um texto em qualquer programa e aperte **Ctrl + Alt + K** (corrigir) ou **Ctrl + Alt + J** (menu: corrigir, formal, mais curto, mais simples).
- **No Chrome:** sugere correções sozinho nos sites que você escolher e funciona pelo botão direito em qualquer site.

## Qual IA escolher

| Provedor | Custo | Privacidade |
|---|---|---|
| **Ollama / LM Studio** (local) | Grátis | O texto **não sai do computador**. Precisa de um PC razoável (16 GB de RAM ajudam). |
| **Gemini** | Faixa grátis | Na faixa grátis, o Google pode usar os textos e eles **podem ser lidos por revisores humanos**. |
| **Claude** (Anthropic) | Pago por uso, centavos por mês | Não usa os textos da API para treinar. |
| **OpenAI** | Pago por uso | Não usa os textos da API para treinar. |
| **Mistral** | Pago por uso | Empresa europeia (GDPR). Na API paga, não usa os textos para treinar. |
| **Outro compatível com OpenAI** | Depende | Seu próprio servidor, vLLM, llama.cpp, Groq, OpenRouter… |

Em qualquer provedor:
- Bancos, governo, senhas e saúde ficam **bloqueados**.
- Textos em que a Fixa detecta **CPF ou número de cartão** são **bloqueados** antes do envio.

### Onde pegar a chave
- **Gemini:** aistudio.google.com > **Get API key**. Não ative o faturamento, para ficar na faixa grátis. A cota renova todo dia.
- **Claude:** platform.claude.com > API keys.
- **OpenAI:** platform.openai.com > API keys.
- **Mistral:** console.mistral.ai > API keys.
- **Local:** não precisa de chave. Instale o [Ollama](https://ollama.com) e baixe um modelo (`ollama pull gemma3:4b`), ou abra o [LM Studio](https://lmstudio.ai), carregue um modelo e ligue o servidor local.

## Instalar no Windows
Extraia o zip numa pasta fixa e clique duas vezes em **Instalar-Install.cmd**. Ou, no PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1
```

O instalador:
- faz a Fixa abrir junto com o Windows;
- cria os atalhos no menu Iniciar;
- liga a ponte que mostra no Chrome as correções feitas no Windows;
- abre a janela **Fixa - configurar**, para você escolher a IA e colar a chave.

A chave fica criptografada (`chave*.dat`), e só a sua conta do Windows consegue ler. A arara aparece perto do relógio: clique com o botão direito nela para configurar ou fechar.

- **Trocar a IA, os atalhos ou dizer como você escreve:** menu Iniciar > **Fixa - configurar**.
- **O que fica bloqueado:** no `config.json`, nas listas `titulosBloqueados` (título da janela) e `processosBloqueados` (programa).
- **Desinstalar:** `powershell -ExecutionPolicy Bypass -File .\instalar.ps1 -Remover`.

### Usar um botão do mouse
No programa do mouse, ligue um botão a **Ctrl + Alt + K** (corrigir) ou **Ctrl + Alt + J** (menu). Funciona em qualquer programa.
- **Logi Options+:** Botões › Atalho de teclado
- **G HUB:** Atribuições › Teclas
- **Redragon:** Combinação de teclas

## Instalar no Chrome
1. Em `chrome://extensions`, ligue o **Modo do desenvolvedor** (deixe ligado).
2. Clique em **Carregar sem compactação** e escolha a pasta `chrome-extensao\dist`.
3. Clique na arara na barra do Chrome > **Abrir opções**. Escolha a IA, cole a chave e clique em **Testar conexão**.
   - Com outro provedor que não o Gemini, o Chrome pede permissão para acessar o servidor dele. Isso só acontece uma vez.
   - **Buscar modelos** lista os modelos disponíveis. No modo local, mostra os que você já baixou.

Para usar:
- **Nos sites automáticos** (Gmail, WhatsApp Web e LinkedIn, por padrão), pare de digitar por 2 segundos e aparece o balão com **Aplicar** e **Ignorar**. Depois de aplicar, dá para **Desfazer**.
- **Em qualquer site**, selecione o texto e use o botão direito > **Fixa**, ou **Ctrl + Shift + Espaço**.
- **Pausar num site:** clique na arara na barra do Chrome > **Pausar aqui**.
- **Ligar num site com um clique:** em qualquer site, clique na arara > **✨ Corrigir sozinho aqui**. Já vale na aba aberta.
- **Botão do mouse:** na aba **Atalhos**, a Fixa mostra quais programas de mouse você tem (Logi Options+, G HUB, Redragon) e abre o certo com um clique.
- **Atualizou a Fixa?** No Windows ela reabre sozinha; no Chrome, clique em ↻ em chrome://extensions.
- **Reserva no computador:** se a IA na nuvem falhar (cota, internet), a Fixa usa o Ollama ou o LM Studio, se estiverem abertos. Liga em **Geral › IA que corrige**.
- **Ela aprende com o uso:** depois de 3 usos num site, oferece ligar a correção automática ali; se você sempre usa "Formal" num site, oferece deixá-lo sempre formal; se você desfaz uma sugestão que mudou um nome ou sigla, oferece protegê-la.
- **Windows:** depois de corrigir aparece **Desfazer** por 6 segundos. Clique duas vezes na arara perto do relógio para corrigir o texto copiado.
- **Resumo da semana:** na aba **Histórico**, os tipos de erro que você mais comete (só contagens, nunca o texto).

- **Tom por site:** formal no Outlook e no LinkedIn, informal no WhatsApp. Mude na aba **Sites** das opções.
- **Palavras protegidas:** nomes, siglas e termos que a IA nunca muda (aba **Palavras**).
- **Traduzir:** no botão direito e no menu do Windows (Ctrl + Alt + J › 5), entre o seu idioma e o que você escolher.
- **Histórico:** as últimas 10 correções do Chrome, para recuperar o texto original. Fica só no seu computador e pode ser desligado.
- **Procurar IA no seu computador:** nas opções, acha o Ollama ou o LM Studio aberto e os modelos baixados.
- **Idiomas:** a interface fica em português, inglês, espanhol, alemão ou francês (segue o Chrome e o Windows, ou escolha nas opções). A tradução vai do seu idioma para outro que você escolher, entre 18. A correção sempre mantém o idioma do texto.
- **Dados sensíveis:** textos em que a Fixa detecta CPF, número de cartão, IBAN ou Social Security Number (EUA) são bloqueados. Nenhum detector é perfeito: confira antes de enviar algo sigiloso. A lista de bloqueio inclui bancos e governos do Brasil e de fora.

O seu jeito de escrever e as palavras protegidas ficam iguais no Chrome e no Windows (pela ponte). A IA, o modelo e a chave são separados: dá até para usar uma IA em cada um.

## Problemas comuns
- **"Não encontrei o Ollama":** abra o Ollama (ícone perto do relógio).
- **O Ollama recusa a extensão (erro 403):** feche o Ollama, crie a variável de ambiente `OLLAMA_ORIGINS` com o valor `chrome-extension://*` e abra de novo.
- **Modelo local muito lento:** escolha um modelo menor, como `gemma3:4b` ou `llama3.2:3b`.
- **"Limite atingido":** no Gemini grátis, a cota renova todo dia. Nos pagos, confira o crédito da conta.
- **Gemini:** se o modelo escolhido estiver ocupado ou sem cota, a Fixa tenta sozinha `gemini-3.5-flash-lite` e `gemini-flash-latest`.

## Se mudar o código
- **Extensão:** dentro de `chrome-extensao`, rode `npm install` (só na primeira vez) e `npm run build`, e clique em ↻ em `chrome://extensions`. Para testar: `node teste.mjs` e `node teste-provedores.mjs`.
- **Ícones:** `chrome-extensao\gerar-icones.ps1` redesenha a arara em todos os tamanhos e o `revisor.ico`.
- **Log:** `revisor.log` registra só erros, nunca o texto.
