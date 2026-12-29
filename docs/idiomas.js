// Textos do site em espanhol, alemão e francês. A chave é o texto em inglês do index.html.
// Site texts in Spanish, German and French. The key is the English text in index.html.
const TEXTOS = {
  "Code on GitHub": ["Código en GitHub", "Code auf GitHub", "Code sur GitHub"],
  "Your text <span>error-free</span>, with the AI you choose.": ["Tu texto <span>sin errores</span>, con la IA que elijas.", "Dein Text <span>ohne Fehler</span>, mit der KI deiner Wahl.", "Votre texte <span>sans fautes</span>, avec l'IA de votre choix."],
  "Fixa corrects and rewrites in Chrome and in any Windows program. Use free Gemini, Claude, OpenAI, Mistral or an AI running on your own computer.": ["Fixa corrige y reescribe en Chrome y en cualquier programa de Windows. Usa Gemini gratis, Claude, OpenAI, Mistral o una IA en tu propio ordenador.", "Fixa korrigiert und formuliert um, in Chrome und in jedem Windows-Programm. Mit kostenlosem Gemini, Claude, OpenAI, Mistral oder einer KI auf deinem eigenen Computer.", "Fixa corrige et reformule dans Chrome et dans tous les programmes Windows. Avec Gemini gratuit, Claude, OpenAI, Mistral ou une IA sur votre propre ordinateur."],
  "Download for free": ["Descargar gratis", "Kostenlos herunterladen", "Télécharger gratuitement"],
  "Compare": ["Comparar", "Vergleichen", "Comparer"],
  "Windows 10/11 and Google Chrome. Open source (MIT). No account, no server of ours.": ["Windows 10/11 y Google Chrome. Código abierto (MIT). Sin cuenta y sin servidor nuestro.", "Windows 10/11 und Google Chrome. Open Source (MIT). Kein Konto, kein Server von uns.", "Windows 10/11 et Google Chrome. Open source (MIT). Sans compte, sans serveur à nous."],
  "Why install it": ["Por qué instalarla", "Warum installieren", "Pourquoi l'installer"],
  "So you can stop copying text into an AI chat, asking for a fix and pasting it back.": ["Para dejar de copiar el texto en un chat de IA, pedir la corrección y volver a pegarlo.", "Damit du Texte nicht mehr in einen KI-Chat kopieren, korrigieren lassen und zurückkopieren musst.", "Pour ne plus copier votre texte dans un chat d'IA, demander une correction et le recoller."],
  "Fixes text where you are": ["Corrige donde estás", "Korrigiert, wo du gerade schreibst", "Corrige là où vous écrivez"],
  "Select, press the shortcut and the text is replaced right there. Changed your mind? Just undo.": ["Selecciona, pulsa el atajo y el texto se reemplaza ahí mismo. ¿Cambiaste de idea? Solo deshaz.", "Markieren, Tastenkürzel drücken, und der Text wird direkt dort ersetzt. Anders überlegt? Einfach rückgängig machen.", "Sélectionnez, appuyez sur le raccourci et le texte est remplacé sur place. Vous changez d'avis ? Annulez."],
  "No subscription": ["Sin suscripción", "Kein Abo", "Sans abonnement"],
  "With Gemini's free tier or an AI on your computer, you pay nothing.": ["Con el nivel gratuito de Gemini o una IA en tu ordenador, no pagas nada.", "Mit der kostenlosen Stufe von Gemini oder einer KI auf deinem Computer zahlst du nichts.", "Avec l'offre gratuite de Gemini ou une IA sur votre ordinateur, vous ne payez rien."],
  "You know where your text goes": ["Sabes adónde va tu texto", "Du weißt, wohin dein Text geht", "Vous savez où va votre texte"],
  "Only to the AI you chose. And the code is open: anyone can check.": ["Solo a la IA que elegiste. Y el código es abierto: cualquiera puede comprobarlo.", "Nur an die KI deiner Wahl. Und der Code ist offen: Jeder kann es prüfen.", "Uniquement vers l'IA que vous avez choisie. Et le code est ouvert : chacun peut vérifier."],
  "It still sounds like you": ["Sigue sonando a ti", "Es klingt weiter nach dir", "Cela vous ressemble toujours"],
  "It follows your writing style and leaves alone the names and acronyms you protect.": ["Sigue tu forma de escribir y no toca los nombres y siglas que protejas.", "Fixa folgt deinem Schreibstil und lässt geschützte Namen und Abkürzungen in Ruhe.", "Fixa suit votre style et ne touche pas aux noms et sigles que vous protégez."],
  "<b>It may not be for you</b> if you use a Mac, want corrections on your phone, prefer a one-click install or want each mistake explained. <a href=\"#comparar\">See the comparison</a>.": ["<b>Quizá no sea para ti</b> si usas Mac, quieres corregir en el móvil, prefieres instalar con un clic o quieres que se explique cada error. <a href=\"#comparar\">Mira la comparación</a>.", "<b>Vielleicht ist es nichts für dich</b>, wenn du einen Mac nutzt, auf dem Handy korrigieren willst, eine Installation mit einem Klick bevorzugst oder jeden Fehler erklärt haben möchtest. <a href=\"#comparar\">Zum Vergleich</a>.", "<b>Fixa n'est peut-être pas pour vous</b> si vous utilisez un Mac, voulez corriger sur votre téléphone, préférez une installation en un clic ou voulez une explication de chaque faute. <a href=\"#comparar\">Voir la comparaison</a>."],
  "Everything a corrector needs, nothing you didn't ask for": ["Todo lo que necesita un corrector, y nada que no pediste", "Alles, was eine Korrekturhilfe braucht, und nichts, was du nicht wolltest", "Tout ce qu'il faut à un correcteur, rien que vous n'ayez demandé"],
  "Works where you already write: WhatsApp Web, Gmail, LinkedIn, Notion, Word, Teams.": ["Funciona donde ya escribes: WhatsApp Web, Gmail, LinkedIn, Notion, Word, Teams.", "Funktioniert dort, wo du schon schreibst: WhatsApp Web, Gmail, LinkedIn, Notion, Word, Teams.", "Fonctionne là où vous écrivez déjà : WhatsApp Web, Gmail, LinkedIn, Notion, Word, Teams."],
  "One shortcut, any program": ["Un atajo, cualquier programa", "Ein Tastenkürzel, jedes Programm", "Un raccourci, tous les programmes"],
  "Select text and press Ctrl + Alt + K. Or Ctrl + Alt + J for formal, shorter, simpler or translate.": ["Selecciona el texto y pulsa Ctrl + Alt + K. O Ctrl + Alt + J para formal, más corto, más simple o traducir.", "Text markieren und Strg + Alt + K drücken. Oder Strg + Alt + J für förmlich, kürzer, einfacher oder übersetzen.", "Sélectionnez le texte et appuyez sur Ctrl + Alt + K. Ou Ctrl + Alt + J pour formel, plus court, plus simple ou traduire."],
  "Automatic correction": ["Corrección automática", "Automatische Korrektur", "Correction automatique"],
  "On the sites you pick, stop typing and a suggestion appears. Apply or ignore in one click.": ["En los sitios que elijas, deja de escribir y aparece la sugerencia. Aplica o ignora con un clic.", "Auf den Websites deiner Wahl erscheint ein Vorschlag, sobald du aufhörst zu tippen. Mit einem Klick übernehmen oder ignorieren.", "Sur les sites de votre choix, arrêtez de taper et une suggestion apparaît. Appliquez ou ignorez en un clic."],
  "You choose the AI": ["Tú eliges la IA", "Du wählst die KI", "Vous choisissez l'IA"],
  "Gemini (free tier), Claude, OpenAI, Mistral, or Ollama and LM Studio on your computer, with nothing leaving it.": ["Gemini (nivel gratuito), Claude, OpenAI, Mistral, u Ollama y LM Studio en tu ordenador, sin que nada salga de él.", "Gemini (kostenlose Stufe), Claude, OpenAI, Mistral oder Ollama und LM Studio auf deinem Computer, ohne dass etwas ihn verlässt.", "Gemini (offre gratuite), Claude, OpenAI, Mistral, ou Ollama et LM Studio sur votre ordinateur, sans que rien n'en sorte."],
  "Your way": ["A tu manera", "Auf deine Art", "À votre façon"],
  "Describe how you write, protect names and acronyms the AI must never change, and set a tone per site.": ["Di cómo escribes, protege nombres y siglas que la IA nunca debe cambiar y elige el tono de cada sitio.", "Beschreibe deinen Stil, schütze Namen und Abkürzungen, die die KI nie ändern darf, und lege pro Website einen Ton fest.", "Décrivez votre style, protégez les noms et sigles que l'IA ne doit jamais changer et choisissez un ton par site."],
  "Blocks what's sensitive": ["Bloquea lo sensible", "Blockiert Sensibles", "Bloque ce qui est sensible"],
  "Doesn't run on the bank, government, health and password manager sites on its list. Blocks text where it detects a card number, IBAN, SSN or CPF.": ["No funciona en los sitios de bancos, gobierno, salud y gestores de contraseñas de su lista. Bloquea los textos en los que detecta tarjeta, IBAN, SSN o CPF.", "Läuft nicht auf den Seiten von Banken, Behörden, Gesundheitsdiensten und Passwortmanagern in seiner Liste. Blockiert Texte, in denen eine Kartennummer, IBAN, SSN oder CPF erkannt wird.", "Ne fonctionne pas sur les sites de banques, d'administrations, de santé et de gestion de mots de passe de sa liste. Bloque les textes où une carte, un IBAN, un SSN ou un CPF est détecté."],
  "Many languages": ["Muchos idiomas", "Viele Sprachen", "De nombreuses langues"],
  "Corrects in the text's own language. Interface in English, Portuguese, Spanish, German and French, translation across 18 languages.": ["Corrige en el idioma del texto. Interfaz en español, inglés, portugués, alemán y francés, y traducción entre 18 idiomas.", "Korrigiert in der Sprache des Textes. Oberfläche auf Deutsch, Englisch, Portugiesisch, Spanisch und Französisch, Übersetzung zwischen 18 Sprachen.", "Corrige dans la langue du texte. Interface en français, anglais, portugais, espagnol et allemand, traduction entre 18 langues."],
  "Your texts never go through us": ["Tus textos no pasan por nosotros", "Deine Texte laufen nie über uns", "Vos textes ne passent jamais par nous"],
  "There is no Fixa server. Text goes straight from your computer to the AI you chose, with your own key, stored only on your computer. With a local AI, nothing leaves the machine.": ["No existe un servidor de Fixa. El texto va directo de tu ordenador a la IA que elegiste, con tu propia clave, guardada solo en tu ordenador. Con una IA local, nada sale del equipo.", "Es gibt keinen Fixa-Server. Der Text geht direkt von deinem Computer an die KI deiner Wahl, mit deinem eigenen Schlüssel, der nur auf deinem Computer liegt. Mit einer lokalen KI verlässt nichts das Gerät.", "Il n'y a pas de serveur Fixa. Le texte va directement de votre ordinateur à l'IA choisie, avec votre propre clé, conservée uniquement sur votre ordinateur. Avec une IA locale, rien ne quitte la machine."],
  "Any OpenAI-compatible": ["Cualquiera compatible con OpenAI", "Alle OpenAI-kompatiblen", "Tout service compatible OpenAI"],
  "An honest comparison": ["Una comparación sincera", "Ein ehrlicher Vergleich", "Une comparaison honnête"],
  "Fixa isn't better at everything. It wins on price, privacy and choice of AI; it loses on polish, installation and explaining mistakes.": ["Fixa no es mejor en todo. Gana en precio, privacidad y elección de la IA; pierde en acabado, instalación y explicación de los errores.", "Fixa ist nicht in allem besser. Es gewinnt bei Preis, Datenschutz und KI-Auswahl und verliert bei Feinschliff, Installation und Fehlererklärungen.", "Fixa n'est pas meilleur en tout. Il gagne sur le prix, la confidentialité et le choix de l'IA ; il perd sur la finition, l'installation et l'explication des fautes."],
  "<b>Bottom line:</b> if you want the most complete, polished checker and don't mind paying, Grammarly, LanguageTool and QuillBot are better. Fixa is for people who want free, private, their own choice of AI and any Windows program. \"Chrome AI\" is the \"Help me write\" feature. Prices checked in December 2026; prices and features may change. Found a mistake? <a href=\"https://github.com/caiocesarvl/fixa/issues\">Tell us</a>.": ["<b>En resumen:</b> si quieres el corrector más completo y pulido y no te importa pagar, Grammarly, LanguageTool y QuillBot son mejores. Fixa es para quien quiere algo gratis, privado, con la IA que elija y en cualquier programa de Windows. \"IA de Chrome\" es la función \"Ayúdame a escribir\". Precios consultados en diciembre de 2026; precios y funciones pueden cambiar. ¿Encontraste un error? <a href=\"https://github.com/caiocesarvl/fixa/issues\">Avísanos</a>.", "<b>Fazit:</b> Wenn du die vollständigste, ausgereifteste Lösung willst und gern dafür zahlst, sind Grammarly, LanguageTool und QuillBot besser. Fixa ist für alle, die es kostenlos, privat, mit freier KI-Wahl und in jedem Windows-Programm möchten. \"Chrome-KI\" ist die Funktion \"Formulierungshilfe\". Preise geprüft im Dezember 2026; Preise und Funktionen können sich ändern. Fehler gefunden? <a href=\"https://github.com/caiocesarvl/fixa/issues\">Sag uns Bescheid</a>.", "<b>En résumé :</b> si vous voulez le correcteur le plus complet et le plus abouti et que payer ne vous gêne pas, Grammarly, LanguageTool et QuillBot sont meilleurs. Fixa s'adresse à ceux qui veulent du gratuit, du privé, l'IA de leur choix et tous les programmes Windows. \"IA de Chrome\" est la fonction \"Aidez-moi à écrire\". Prix vérifiés en décembre 2026 ; prix et fonctions peuvent changer. Une erreur ? <a href=\"https://github.com/caiocesarvl/fixa/issues\">Dites-le-nous</a>."],
  "How to install": ["Cómo instalar", "Installation", "Comment installer"],
  "About 5 minutes. It's not on the Chrome Web Store yet, so the extension is loaded from a folder.": ["Unos 5 minutos. Todavía no está en la Chrome Web Store, así que la extensión se carga desde una carpeta.", "Etwa 5 Minuten. Fixa ist noch nicht im Chrome Web Store, daher wird die Erweiterung aus einem Ordner geladen.", "Environ 5 minutes. Fixa n'est pas encore sur le Chrome Web Store, l'extension se charge donc depuis un dossier."],
  "<a href=\"https://github.com/caiocesarvl/fixa/releases/latest/download/Fixa.zip\">Download Fixa.zip</a> and extract it to a permanent folder, e.g. <code>Documents\\Fixa</code>.": ["<a href=\"https://github.com/caiocesarvl/fixa/releases/latest/download/Fixa.zip\">Descarga Fixa.zip</a> y extráelo en una carpeta fija, por ejemplo <code>Documentos\\Fixa</code>.", "<a href=\"https://github.com/caiocesarvl/fixa/releases/latest/download/Fixa.zip\">Lade Fixa.zip herunter</a> und entpacke es in einen festen Ordner, z. B. <code>Dokumente\\Fixa</code>.", "<a href=\"https://github.com/caiocesarvl/fixa/releases/latest/download/Fixa.zip\">Téléchargez Fixa.zip</a> et extrayez-le dans un dossier permanent, par exemple <code>Documents\\Fixa</code>."],
  "Double-click <code>Instalar-Install.cmd</code>. If Windows says it doesn't recognize the file, click <b>More info</b> › <b>Run anyway</b>. The macaw shows up near the clock and a window opens to choose the AI and paste the key.": ["Haz doble clic en <code>Instalar-Install.cmd</code>. Si Windows avisa de que no reconoce el archivo, haz clic en <b>Más información</b> › <b>Ejecutar de todas formas</b>. El guacamayo aparece junto al reloj y se abre una ventana para elegir la IA y pegar la clave.", "Doppelklicke auf <code>Instalar-Install.cmd</code>. Wenn Windows die Datei nicht kennt, klicke auf <b>Weitere Informationen</b> › <b>Trotzdem ausführen</b>. Der Ara erscheint neben der Uhr und ein Fenster öffnet sich, um die KI zu wählen und den Schlüssel einzufügen.", "Double-cliquez sur <code>Instalar-Install.cmd</code>. Si Windows ne reconnaît pas le fichier, cliquez sur <b>Informations complémentaires</b> › <b>Exécuter quand même</b>. L'ara apparaît près de l'horloge et une fenêtre s'ouvre pour choisir l'IA et coller la clé."],
  "In Chrome, open <code>chrome://extensions</code>, turn on <b>Developer mode</b>, click <b>Load unpacked</b> and pick the <code>chrome-extensao\\dist</code> folder.": ["En Chrome, abre <code>chrome://extensions</code>, activa el <b>Modo de desarrollador</b>, haz clic en <b>Cargar descomprimida</b> y elige la carpeta <code>chrome-extensao\\dist</code>.", "Öffne in Chrome <code>chrome://extensions</code>, schalte den <b>Entwicklermodus</b> ein, klicke auf <b>Entpackte Erweiterung laden</b> und wähle den Ordner <code>chrome-extensao\\dist</code>.", "Dans Chrome, ouvrez <code>chrome://extensions</code>, activez le <b>Mode développeur</b>, cliquez sur <b>Charger l'extension non empaquetée</b> et choisissez le dossier <code>chrome-extensao\\dist</code>."],
  "Done: select some text and press <b>Ctrl + Alt + K</b>.": ["Listo: selecciona un texto y pulsa <b>Ctrl + Alt + K</b>.", "Fertig: Text markieren und <b>Strg + Alt + K</b> drücken.", "C'est prêt : sélectionnez un texte et appuyez sur <b>Ctrl + Alt + K</b>."],
  "Questions": ["Preguntas", "Fragen", "Questions"],
  "Is it really free?": ["¿De verdad es gratis?", "Ist es wirklich kostenlos?", "Est-ce vraiment gratuit ?"],
  "Fixa is free and open source. You only pay for the AI if you pick a paid one. Gemini has a free tier, and Ollama or LM Studio run on your computer at no cost.": ["Fixa es gratis y de código abierto. Solo pagas la IA si eliges una de pago. Gemini tiene un nivel gratuito, y Ollama o LM Studio funcionan en tu ordenador sin coste.", "Fixa ist kostenlos und Open Source. Du zahlst nur für die KI, wenn du eine kostenpflichtige wählst. Gemini hat eine kostenlose Stufe, und Ollama oder LM Studio laufen gratis auf deinem Computer.", "Fixa est gratuit et open source. Vous ne payez l'IA que si vous en choisissez une payante. Gemini a une offre gratuite, et Ollama ou LM Studio tournent sur votre ordinateur sans frais."],
  "On Gemini's free tier, does Google see my texts?": ["En el nivel gratuito de Gemini, ¿Google ve mis textos?", "Sieht Google meine Texte in der kostenlosen Stufe von Gemini?", "Avec l'offre gratuite de Gemini, Google voit-il mes textes ?"],
  "On the free tier, Google may use the texts to improve its models. For confidential text, use a paid key or a local AI.": ["En el nivel gratuito, Google puede usar los textos para mejorar sus modelos. Para textos confidenciales, usa una clave de pago o una IA local.", "In der kostenlosen Stufe kann Google die Texte zur Verbesserung seiner Modelle nutzen. Für Vertrauliches nimm einen bezahlten Schlüssel oder eine lokale KI.", "Avec l'offre gratuite, Google peut utiliser les textes pour améliorer ses modèles. Pour un texte confidentiel, utilisez une clé payante ou une IA locale."],
  "What if the free quota runs out?": ["¿Y si se acaba la cuota gratuita?", "Was, wenn das kostenlose Kontingent aufgebraucht ist?", "Et si le quota gratuit est épuisé ?"],
  "Fixa tries other Gemini models by itself and, if Ollama or LM Studio is running, uses it as a backup. A daily limit protects your quota.": ["Fixa prueba otros modelos de Gemini por su cuenta y, si Ollama o LM Studio están abiertos, los usa como reserva. Un límite diario protege tu cuota.", "Fixa probiert selbst andere Gemini-Modelle und nutzt Ollama oder LM Studio als Reserve, falls sie laufen. Ein Tageslimit schützt dein Kontingent.", "Fixa essaie seul d'autres modèles Gemini et, si Ollama ou LM Studio est ouvert, s'en sert en secours. Une limite quotidienne protège votre quota."],
  "Does it work on Mac or Edge?": ["¿Funciona en Mac o Edge?", "Funktioniert es auf dem Mac oder in Edge?", "Fonctionne-t-il sur Mac ou Edge ?"],
  "The any-program shortcut part is Windows-only. The extension is built for Chrome.": ["El atajo para cualquier programa es solo para Windows. La extensión está hecha para Chrome.", "Das Tastenkürzel für alle Programme gibt es nur für Windows. Die Erweiterung ist für Chrome gemacht.", "Le raccourci pour tous les programmes est réservé à Windows. L'extension est conçue pour Chrome."],
  "Questions, ideas or bugs: <a href=\"mailto:fixa.snack022@passinbox.com\">fixa.snack022@passinbox.com</a> or <a href=\"https://github.com/caiocesarvl/fixa/issues\">on GitHub</a>.": ["Dudas, ideas o errores: <a href=\"mailto:fixa.snack022@passinbox.com\">fixa.snack022@passinbox.com</a> o <a href=\"https://github.com/caiocesarvl/fixa/issues\">en GitHub</a>.", "Fragen, Ideen oder Fehler: <a href=\"mailto:fixa.snack022@passinbox.com\">fixa.snack022@passinbox.com</a> oder <a href=\"https://github.com/caiocesarvl/fixa/issues\">auf GitHub</a>.", "Questions, idées ou bugs : <a href=\"mailto:fixa.snack022@passinbox.com\">fixa.snack022@passinbox.com</a> ou <a href=\"https://github.com/caiocesarvl/fixa/issues\">sur GitHub</a>."],
  "Fixa is an independent project, not affiliated with Google, Anthropic, OpenAI, Mistral, Grammarly, QuillBot or LanguageTool. Names and trademarks belong to their owners.": ["Fixa es un proyecto independiente, sin relación con Google, Anthropic, OpenAI, Mistral, Grammarly, QuillBot ni LanguageTool. Los nombres y marcas pertenecen a sus dueños.", "Fixa ist ein unabhängiges Projekt ohne Verbindung zu Google, Anthropic, OpenAI, Mistral, Grammarly, QuillBot oder LanguageTool. Namen und Marken gehören ihren Inhabern.", "Fixa est un projet indépendant, sans lien avec Google, Anthropic, OpenAI, Mistral, Grammarly, QuillBot ou LanguageTool. Les noms et marques appartiennent à leurs propriétaires."],
  "Fixa · open source, MIT license · <a href=\"https://github.com/caiocesarvl/fixa\">GitHub</a>": ["Fixa · código abierto, licencia MIT · <a href=\"https://github.com/caiocesarvl/fixa\">GitHub</a>", "Fixa · Open Source, MIT-Lizenz · <a href=\"https://github.com/caiocesarvl/fixa\">GitHub</a>", "Fixa · open source, licence MIT · <a href=\"https://github.com/caiocesarvl/fixa\">GitHub</a>"],
  "Example in Chrome, with made-up text.": ["Ejemplo en Chrome, con texto inventado.", "Beispiel in Chrome, mit erfundenem Text.", "Exemple dans Chrome, avec un texte inventé."],
  "On Windows, in any program": ["En Windows, en cualquier programa", "In Windows, in jedem Programm", "Sous Windows, dans tous les programmes"],
  "Select the text and press <b>Ctrl + Alt + K</b>. Fixa replaces it right there, and you can undo.": ["Selecciona el texto y pulsa <b>Ctrl + Alt + K</b>. Fixa lo reemplaza ahí mismo, y puedes deshacer.", "Text markieren und <b>Strg + Alt + K</b> drücken. Fixa ersetzt ihn direkt dort, und du kannst es rückgängig machen.", "Sélectionnez le texte et appuyez sur <b>Ctrl + Alt + K</b>. Fixa le remplace sur place, et vous pouvez annuler."],
  "Demonstration, with made-up text.": ["Demostración, con texto inventado.", "Vorführung mit erfundenem Text.", "Démonstration, avec un texte inventé."],
  "Price": ["Precio","Preis","Prix"],
  "Free": ["Gratis","Kostenlos","Gratuit"],
  "paid AI is optional": ["la IA de pago es opcional","bezahlte KI ist optional","IA payante facultative"],
  "US$12–30/mo": ["12 a 30 USD/mes","12–30 US$/Monat","12 à 30 $ US/mois"],
  "US$99.95/yr": ["99,95 USD/año","99,95 US$/Jahr","99,95 $ US/an"],
  "limited free plan": ["gratis limitado","begrenzt kostenlos","gratuit limité"],
  "Paid extension": ["Extensión de pago","Erweiterung kostet","Extension payante"],
  "Portuguese": ["Portugués","Portugiesisch","Portugais"],
  "Paid plan": ["Plan de pago","Bezahlplan","Offre payante"],
  "Not confirmed": ["No confirmado","Nicht bestätigt","Non confirmé"],
  "Your text goes to": ["Tu texto va a","Dein Text geht an","Votre texte va vers"],
  "The AI you choose": ["La IA que elijas","Die KI deiner Wahl","L'IA de votre choix"],
  "Their servers": ["Sus servidores","Deren Server","Leurs serveurs"],
  "Their servers or yours": ["Sus servidores o el tuyo","Deren Server oder deiner","Leurs serveurs ou le vôtre"],
  "Choice of AI": ["Elección de la IA","Wahl der KI","Choix de l'IA"],
  "Cloud or your PC": ["Nube o tu PC","Cloud oder dein PC","Cloud ou votre PC"],
  "Gemini only": ["Solo Gemini","Nur Gemini","Gemini uniquement"],
  "Works on": ["Funciona en","Läuft auf","Fonctionne sur"],
  "Browser": ["Navegador","Browser","Navigateur"],
  "Mobile": ["Móvil","Handy","Mobile"],
  "Underlines as you type": ["Subraya al escribir","Unterstreicht beim Tippen","Souligne en direct"],
  "Suggests after a pause": ["Sugiere tras una pausa","Schlägt nach Pause vor","Suggère après une pause"],
  "Explains mistakes": ["Explica los errores","Erklärt Fehler","Explique les fautes"],
  "Your style and names": ["Tu estilo y nombres","Dein Stil und Namen","Votre style et vos noms"],
  "Dictionary only": ["Solo diccionario","Nur Wörterbuch","Dictionnaire seulement"],
  "Install": ["Instalación","Installation","Installation"],
  "Manual": ["Manual","Manuell","Manuelle"],
  "1 click": ["1 clic","1 Klick","1 clic"],
  "Built in": ["Ya viene en Chrome","In Chrome enthalten","Intégré à Chrome"],
  "Support": ["Soporte","Support","Assistance"],
  "Yes": ["Sí","Ja","Oui"],
  "No": ["No","Nein","Non"],
  "Chrome AI": ["IA de Chrome","Chrome-KI","IA de Chrome"],
};

const TITULOS = {
  pt: "Fixa: corretor de texto com a IA que você escolher",
  en: "Fixa: text corrector with the AI you choose",
  es: "Fixa: corrector de textos con la IA que elijas",
  de: "Fixa: Textkorrektur mit der KI deiner Wahl",
  fr: "Fixa : correcteur de texte avec l'IA de votre choix",
};
const ORDEM = ["es", "de", "fr"];

// Cada texto em inglês (na tabela, cada célula) guarda o original para poder trocar de idioma.
const pedacos = [...document.querySelectorAll("[data-en]")]
  .flatMap((e) => (e.classList.contains("tabela") ? [...e.querySelectorAll("[data-t]")] : [e]))
  .map((e) => ({ e, en: e.innerHTML.trim() }));

function aplicarIdioma(l) {
  document.documentElement.lang = l === "pt" ? "pt-BR" : l;
  document.title = TITULOS[l];
  document.getElementById("exemplo").src = `exemplo-${l}.gif`;
  document.getElementById("exemplo-win").src = `windows-${l}.gif`;
  const i = ORDEM.indexOf(l);
  for (const p of pedacos) p.e.innerHTML = (i >= 0 && TEXTOS[p.en]?.[i]) || p.en;
}

const seletor = document.getElementById("idioma");
const valido = (l) => (l && TITULOS[l.slice(0, 2)] ? l.slice(0, 2) : "");
let guardado = "";
try { guardado = localStorage.getItem("idioma"); } catch {}
const inicial = valido(new URLSearchParams(location.search).get("lang")) || valido(guardado) || (navigator.languages || [navigator.language]).map(valido).find(Boolean) || "en";
seletor.value = inicial;
aplicarIdioma(inicial);
seletor.onchange = () => {
  try { localStorage.setItem("idioma", seletor.value); } catch {}
  aplicarIdioma(seletor.value);
};

// O download começa e a página desce até os passos da instalação.
for (const b of document.querySelectorAll(".botao.principal")) b.addEventListener("click", () => setTimeout(() => document.getElementById("instalar").scrollIntoView({ behavior: "smooth" }), 300));
