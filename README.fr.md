# Fixa

[English](README.md) · [Português](LEIA-ME.md) · [Español](README.es.md) · [Deutsch](README.de.md) · **Français**

**[Télécharger Fixa.zip](https://github.com/caiocesarvl/fixa/releases/latest)** · [Site et comparaison avec d'autres correcteurs](https://caiocesarvl.github.io/fixa/?lang=fr) · [Guide pas à pas avec GIF (Gemini et Ollama)](https://caiocesarvl.github.io/fixa/?lang=fr#instalar)

![Exemple : Fixa corrige un texte dans Chrome](https://caiocesarvl.github.io/fixa/exemplo-fr.gif)

![Windows: Ctrl + Alt + K](https://caiocesarvl.github.io/fixa/windows-fr.gif)

Corrige et reformule vos textes avec l'IA de votre choix : **Gemini** (avec une offre gratuite), **Claude**, **OpenAI**, **Mistral** ou un **modèle local** sur votre ordinateur (Ollama ou LM Studio). Le texte va directement de votre ordinateur au fournisseur choisi ; il n'y a aucun serveur Fixa entre les deux.

Il y a deux parties :
- **Windows :** sélectionnez du texte dans n'importe quel programme et appuyez sur **Ctrl + Alt + K** (corriger) ou **Ctrl + Alt + J** (menu : corriger, formel, plus court, plus simple, traduire).
- **Chrome :** suggère des corrections sur les sites de votre choix et fonctionne par clic droit sur tous les sites.

## Quelle IA choisir

| Fournisseur | Coût | Confidentialité |
|---|---|---|
| **Ollama / LM Studio** (local) | Gratuit | Le texte **ne quitte pas votre ordinateur**. Demande un PC correct (16 Go de RAM aident). |
| **Gemini** | Offre gratuite | Avec l'offre gratuite, Google peut utiliser vos textes et **des humains peuvent les lire**. |
| **Claude** (Anthropic) | À l'usage, quelques centimes par mois | Pas d'entraînement avec les textes de l'API. |
| **OpenAI** | À l'usage | Pas d'entraînement avec les textes de l'API. |
| **Mistral** | À l'usage | Entreprise européenne (RGPD). Pas d'entraînement avec l'API payante. |
| **Autre compatible OpenAI** | Variable | Votre propre serveur, vLLM, llama.cpp, Groq, OpenRouter… |

Quel que soit le fournisseur, les sites de banques, d'administrations, de mots de passe et de santé de la liste sont **bloqués**, tout comme les textes où un CPF, un SSN, une carte ou un IBAN est détecté. Aucun détecteur n'est parfait : vérifiez avant d'envoyer un texte confidentiel.

### Où obtenir la clé
- **Gemini :** aistudio.google.com > **Get API key**. N'activez pas la facturation pour rester sur l'offre gratuite.
- **Claude :** platform.claude.com > API keys.
- **OpenAI :** platform.openai.com > API keys.
- **Mistral :** console.mistral.ai > API keys.
- **Local :** aucune clé. Installez [Ollama](https://ollama.com) et téléchargez un modèle (`ollama pull gemma4:e4b`), ou ouvrez [LM Studio](https://lmstudio.ai), chargez un modèle et démarrez le serveur local.

## Installer sous Windows
Extrayez le zip dans un dossier permanent et double-cliquez sur **Instalar-Install.cmd**. Ou, dans PowerShell :

```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1
```

Fixa s'ouvre avec Windows, se trouve dans le menu Démarrer et affiche la fenêtre **Fixa - configurar** pour choisir l'IA et coller la clé. La clé est chiffrée (`chave*.dat`) et seul votre compte Windows peut la lire.

- **Changer l'IA, les raccourcis, la langue ou votre style :** menu Démarrer > **Fixa - configurar**.
- **Désinstaller :** `powershell -ExecutionPolicy Bypass -File .\instalar.ps1 -Remover`.
- **Bouton de souris :** dans le logiciel de la souris (Logi Options+, G HUB, Redragon), associez un bouton à **Ctrl + Alt + K** ou **Ctrl + Alt + J**.

## Installer dans Chrome
1. Dans `chrome://extensions`, activez le **Mode développeur** (laissez-le activé).
2. Cliquez sur **Charger l'extension non empaquetée** et choisissez le dossier `chrome-extensao\dist`. Il est déjà prêt dans le zip.
3. Cliquez sur l'ara dans la barre de Chrome > **Ouvrir les options**. Choisissez l'IA, collez la clé et cliquez sur **Tester la connexion**.

Dans Chrome, la clé reste uniquement dans ce navigateur, sans chiffrement propre.

## Utilisation
- **Sur les sites automatiques** (Gmail, WhatsApp Web et LinkedIn par défaut), arrêtez de taper 2 secondes et la suggestion apparaît avec **Appliquer** et **Ignorer**.
- **Sur tous les sites**, sélectionnez le texte et faites un clic droit > **Fixa**, ou **Ctrl + Maj + Espace**.
- **Ton par site, mots protégés, historique et résumé de la semaine :** dans les options.
- **Traduire :** entre votre langue et une autre, parmi 18. La correction garde toujours la langue du texte.
- **Interface :** français, anglais, portugais, espagnol et allemand. Elle suit Chrome et Windows, ou vous la choisissez dans les options.
- **Secours :** si l'IA en ligne échoue, Fixa utilise Ollama ou LM Studio s'ils sont ouverts.

## Problèmes courants
- **Ollama introuvable :** ouvrez-le (icône près de l'horloge).
- **Ollama refuse l'extension (erreur 403) :** fermez-le, créez la variable d'environnement `OLLAMA_ORIGINS` avec la valeur `chrome-extension://*` et rouvrez-le.
- **Modèle local trop lent :** prenez-en un plus petit, comme `gemma4:e2b`.
- **Limite atteinte :** avec Gemini gratuit, le quota se renouvelle chaque jour. Avec une offre payante, vérifiez votre crédit.

Pour modifier le code, voir le [README en anglais](README.md#changing-the-code). Questions ou bugs : [issues](https://github.com/caiocesarvl/fixa/issues) ou fixa.snack022@passinbox.com.

## Licence
MIT. Voir [LICENSE](LICENSE) et, pour le code tiers, [TERCEIROS.txt](TERCEIROS.txt).
