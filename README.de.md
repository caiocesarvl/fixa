# Fixa

[English](README.md) · [Português](LEIA-ME.md) · [Español](README.es.md) · **Deutsch** · [Français](README.fr.md)

**[Fixa.zip herunterladen](https://github.com/caiocesarvl/fixa/releases/latest)** · [Website und Vergleich mit anderen Korrekturhilfen](https://caiocesarvl.github.io/fixa/?lang=de) · [Schritt-für-Schritt-Anleitung mit GIFs (Gemini und Ollama)](https://caiocesarvl.github.io/fixa/?lang=de#instalar)

![Beispiel: Fixa korrigiert einen Text in Chrome](https://caiocesarvl.github.io/fixa/exemplo-de.gif)

![Windows: Strg + Alt + K](https://caiocesarvl.github.io/fixa/windows-de.gif)

Korrigiert Texte und formuliert sie um, mit der KI deiner Wahl: **Gemini** (mit kostenloser Stufe), **Claude**, **OpenAI**, **Mistral** oder ein **lokales Modell** auf deinem Computer (Ollama oder LM Studio). Der Text geht direkt von deinem Computer an den gewählten Anbieter; es gibt keinen Fixa-Server dazwischen.

Es besteht aus zwei Teilen:
- **Windows:** Text in einem beliebigen Programm markieren und **Strg + Alt + K** (korrigieren) oder **Strg + Alt + J** (Menü: korrigieren, förmlich, kürzer, einfacher, übersetzen) drücken.
- **Chrome:** schlägt auf den Websites deiner Wahl selbst Korrekturen vor und funktioniert per Rechtsklick auf jeder Website.

## Welche KI?

| Anbieter | Kosten | Datenschutz |
|---|---|---|
| **Ollama / LM Studio** (lokal) | Kostenlos | Der Text **verlässt deinen Computer nicht**. Braucht einen ordentlichen PC (16 GB RAM helfen). |
| **Gemini** | Kostenlose Stufe | In der kostenlosen Stufe kann Google deine Texte nutzen, und **Menschen können sie lesen**. |
| **Claude** (Anthropic) | Nach Nutzung, wenige Cent im Monat | Kein Training mit API-Texten. |
| **OpenAI** | Nach Nutzung | Kein Training mit API-Texten. |
| **Mistral** | Nach Nutzung | Europäisches Unternehmen (DSGVO). Kein Training in der bezahlten API. |
| **Andere OpenAI-kompatible** | Unterschiedlich | Eigener Server, vLLM, llama.cpp, Groq, OpenRouter… |

Bei jedem Anbieter sind die Seiten von Banken, Behörden, Passwortmanagern und Gesundheitsdiensten auf der Liste **blockiert**, ebenso Texte, in denen eine CPF, SSN, Kartennummer oder IBAN erkannt wird. Kein Detektor ist perfekt: Prüfe Vertrauliches vor dem Senden.

### Woher kommt der Schlüssel?
- **Gemini:** aistudio.google.com > **Get API key**. Aktiviere keine Abrechnung, wenn du in der kostenlosen Stufe bleiben willst.
- **Claude:** platform.claude.com > API keys.
- **OpenAI:** platform.openai.com > API keys.
- **Mistral:** console.mistral.ai > API keys.
- **Lokal:** kein Schlüssel nötig. Installiere [Ollama](https://ollama.com) und lade ein Modell (`ollama pull gemma4:e4b`), oder öffne [LM Studio](https://lmstudio.ai), lade ein Modell und starte den lokalen Server.

## In Windows installieren
Entpacke die Zip-Datei in einen festen Ordner und doppelklicke auf **Instalar-Install.cmd**. Oder in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1
```

Fixa startet mit Windows, steht im Startmenü und öffnet das Fenster **Fixa - configurar**, in dem du die KI wählst und den Schlüssel einfügst. Der Schlüssel wird verschlüsselt gespeichert (`chave*.dat`); nur dein Windows-Konto kann ihn lesen.

- **KI, Tastenkürzel, Sprache oder Stil ändern:** Startmenü > **Fixa - configurar**.
- **Deinstallieren:** `powershell -ExecutionPolicy Bypass -File .\instalar.ps1 -Remover`.
- **Maustaste:** Weise in der Maus-Software (Logi Options+, G HUB, Redragon) einer Taste **Strg + Alt + K** oder **Strg + Alt + J** zu.

## In Chrome installieren
1. Schalte unter `chrome://extensions` den **Entwicklermodus** ein (eingeschaltet lassen).
2. Klicke auf **Entpackte Erweiterung laden** und wähle den Ordner `chrome-extensao\dist`. Er liegt fertig in der Zip-Datei.
3. Klicke auf den Ara in der Chrome-Leiste > **Einstellungen öffnen**. Wähle die KI, füge den Schlüssel ein und klicke auf **Verbindung testen**.

In Chrome bleibt der Schlüssel nur in diesem Browser, ohne eigene Verschlüsselung.

## So funktioniert es
- **Auf automatischen Websites** (standardmäßig Gmail, WhatsApp Web und LinkedIn): 2 Sekunden nicht tippen, und der Vorschlag erscheint mit **Übernehmen** und **Ignorieren**.
- **Auf jeder Website:** Text markieren und Rechtsklick > **Fixa**, oder **Strg + Umschalt + Leertaste**.
- **Ton pro Website, geschützte Wörter, Verlauf und Wochenübersicht:** in den Einstellungen.
- **Übersetzen:** zwischen deiner Sprache und einer anderen, aus 18. Die Korrektur behält immer die Sprache des Textes.
- **Oberfläche:** Deutsch, Englisch, Portugiesisch, Spanisch und Französisch. Sie folgt Chrome und Windows, oder du wählst sie in den Einstellungen.
- **Reserve:** Fällt die Cloud-KI aus, werden Ollama oder LM Studio genutzt, falls sie laufen.

## Häufige Probleme
- **Ollama wird nicht gefunden:** Starte es (Symbol neben der Uhr).
- **Ollama lehnt die Erweiterung ab (Fehler 403):** Beende es, lege die Umgebungsvariable `OLLAMA_ORIGINS` mit dem Wert `chrome-extension://*` an und starte es neu.
- **Lokales Modell zu langsam:** Nimm ein kleineres, etwa `gemma4:e2b`.
- **Limit erreicht:** Bei kostenlosem Gemini wird das Kontingent täglich erneuert. Bei bezahlten Anbietern prüfe dein Guthaben.

Zum Ändern des Codes siehe die [englische README](README.md#changing-the-code). Fragen oder Fehler: [Issues](https://github.com/caiocesarvl/fixa/issues) oder fixa.snack022@passinbox.com.

## Lizenz
MIT. Siehe [LICENSE](LICENSE) und für Code von Dritten [TERCEIROS.txt](TERCEIROS.txt).
