# Fixa

**English** · [Português](LEIA-ME.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Français](README.fr.md)

**[Download Fixa.zip](https://github.com/caiocesarvl/fixa/releases/latest)** · [Website and comparison with other checkers](https://caiocesarvl.github.io/fixa/?lang=en) · [Step-by-step guide with GIFs (Gemini and Ollama)](https://caiocesarvl.github.io/fixa/?lang=en#instalar)

![Example of Fixa correcting text in Chrome](https://caiocesarvl.github.io/fixa/exemplo-en.gif)

![Windows: Ctrl + Alt + K](https://caiocesarvl.github.io/fixa/windows-en.gif)

Proofreads and rewrites text with the AI you choose: **Gemini** (has a free tier), **Claude**, **OpenAI**, **Mistral** or a **local model** on your own computer (Ollama or LM Studio). Text goes straight from your computer to the provider you picked; there is no Fixa server in between.

The interface is available in English, Portuguese, Spanish, German and French. Corrections keep the text's own language.

It has two parts:
- **Windows:** select text in any program and press **Ctrl + Alt + K** (correct) or **Ctrl + Alt + J** (menu: correct, formal, shorter, simpler).
- **Chrome:** suggests corrections on its own on the sites you choose, and works from the right-click menu on any site.

## Which AI to choose

| Provider | Cost | Privacy |
|---|---|---|
| **Ollama / LM Studio** (local) | Free | Text **never leaves your computer**. Needs a reasonable PC (16 GB of RAM helps). |
| **Gemini** | Free tier | On the free tier, Google may use your text and it **may be read by human reviewers**. |
| **Claude** (Anthropic) | Pay as you go, cents a month | API text is not used for training. |
| **OpenAI** | Pay as you go | API text is not used for training. |
| **Mistral** | Pay as you go | European company (GDPR). On the paid API, text is not used for training. |
| **Other OpenAI-compatible** | Varies | Your own server, vLLM, llama.cpp, Groq, OpenRouter… |

With any provider:
- Banks, government, password and health sites are **blocked**.
- Text in which a **CPF (Brazilian ID) or card number** is detected is **blocked** before sending.

### Where to get a key
- **Gemini:** aistudio.google.com > **Get API key**. Don't enable billing if you want to stay on the free tier. The quota resets daily.
- **Claude:** platform.claude.com > API keys.
- **OpenAI:** platform.openai.com > API keys.
- **Mistral:** console.mistral.ai > API keys.
- **Local:** no key needed. Install [Ollama](https://ollama.com) and pull a model (`ollama pull gemma3:4b`), or open [LM Studio](https://lmstudio.ai), load a model and start the local server.

## Install on Windows
Extract the zip to a permanent folder and double-click **Instalar-Install.cmd**. Or, in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1
```

The installer:
- starts Fixa with Windows;
- adds Start menu shortcuts;
- turns on the bridge that shows Windows corrections in Chrome;
- opens the **Fixa - configurar** window so you can pick the AI and paste the key.

The key is stored encrypted with Windows DPAPI (`chave*.dat`): only your Windows account can read it. A macaw icon appears near the clock: right-click it to configure or quit.

- **Change the AI, the shortcuts or your writing style:** Start menu > **Fixa - configurar**.
- **What is blocked:** in `config.json`, the `titulosBloqueados` (window title) and `processosBloqueados` (program) lists. The installer creates `config.json` from `config.exemplo.json`.
- **Uninstall:** `powershell -ExecutionPolicy Bypass -File .\instalar.ps1 -Remover`.

### Using a mouse button
In your mouse software, map a button to **Ctrl + Alt + K** (correct) or **Ctrl + Alt + J** (menu). It works in any program.
- **Logi Options+:** Buttons › Keyboard shortcut
- **G HUB:** Assignments › Keys
- **Redragon:** Combination key

## Install in Chrome
The downloaded zip already has the `dist` folder ready. If you cloned the code, build it first (needs [Node.js](https://nodejs.org)):

```powershell
cd chrome-extensao
npm install
npm run build
```

1. In `chrome://extensions`, turn on **Developer mode** (leave it on).
2. Click **Load unpacked** and choose the `chrome-extensao\dist` folder.
3. Click the macaw in the Chrome toolbar > **Open options**. Pick the AI, paste the key and click **Test connection**.
   - With any provider other than Gemini, Chrome asks for permission to reach its server. This happens only once.
   - **Find models** lists the available models. In local mode, it shows the ones you have downloaded.

How to use:
- **On automatic sites** (Gmail, WhatsApp Web and LinkedIn by default), stop typing for 2 seconds and a bubble appears with **Apply** and **Ignore**. After applying, you can **Undo**.
- **On any site**, select the text and right-click > **Fixa**, or press **Ctrl + Shift + Space**.
- **Pause on a site:** click the macaw in the Chrome toolbar > **Pause here**.
- **Turn it on for a site in one click:** on any site, click the macaw > **✨ Correct automatically here**. It works right away in the open tab.
- **Mouse button:** in the **Shortcuts** tab, Fixa shows which mouse software you have (Logi Options+, G HUB, Redragon) and opens it in one click.
- **Updated Fixa?** On Windows it restarts by itself; in Chrome, click ↻ at chrome://extensions.
- **Backup on your computer:** if the cloud AI fails (quota, internet), Fixa uses Ollama or LM Studio if they are running. Turn it on in **General › AI that corrects**.
- **It learns as you use it:** after 3 uses on a site it offers to turn on automatic correction there; if you always use "Formal" on a site it offers to make it always formal; if you undo a suggestion that changed a name or acronym, it offers to protect it.
- **Windows:** after a correction, **Undo** shows for 6 seconds. Double-click the macaw near the clock to correct the copied text.
- **Weekly summary:** in the **History** tab, the kinds of mistakes you make most (counts only, never the text).

- **Tone per site:** formal on Outlook and LinkedIn, casual on WhatsApp. Change it in the **Sites** tab of the options.
- **Protected words:** names, acronyms and terms the AI never changes (**Words** tab).
- **Translate:** from the right-click menu and the Windows menu (Ctrl + Alt + J › 5), between your language and the one you choose.
- **History:** the last 10 corrections made in Chrome, to get the original text back. Stored only on your computer, and it can be turned off.
- **Find AI on your computer:** in the options, finds a running Ollama or LM Studio and the models you have downloaded.
- **Languages:** the interface is in English, Portuguese, Spanish, German or French (it follows Chrome and Windows, or pick one in the options). Translation goes from your language to another one you choose, out of 18. Corrections always keep the text's language.
- **Sensitive data:** texts in which a CPF, card number, IBAN or US Social Security Number is detected are blocked. No detector is perfect, so check before sending confidential text. The block list covers banks and government sites in Brazil and abroad.

Your writing style and protected words stay the same in Chrome and Windows (through the bridge). The AI, model and key are separate: you can even use a different AI in each.

## Common problems
- **"Couldn't find Ollama":** start Ollama (icon near the clock).
- **Ollama rejects the extension (error 403):** quit Ollama, create the environment variable `OLLAMA_ORIGINS` with the value `chrome-extension://*` and start it again.
- **Local model too slow:** pick a smaller model, such as `gemma3:4b` or `llama3.2:3b`.
- **"Limit reached":** on free Gemini, the quota resets daily. On paid providers, check your account credit.
- **Gemini:** if the chosen model is busy or out of quota, Fixa falls back to `gemini-3.5-flash-lite` and `gemini-flash-latest`.

## Changing the code
- **Extension:** inside `chrome-extensao`, run `npm install` (first time only) and `npm run build`, then click ↻ in `chrome://extensions`. Tests: `node teste.mjs` and `node teste-provedores.mjs`.
- **Icons:** `chrome-extensao\gerar-icones.ps1` redraws the macaw in every size plus `revisor.ico`.
- **Log:** `revisor.log` records errors only, never your text.

## License
MIT. See [LICENSE](LICENSE).
