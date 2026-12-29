# Fixa

[English](README.md) · [Português](LEIA-ME.md) · **Español** · [Deutsch](README.de.md) · [Français](README.fr.md)

**[Descargar Fixa.zip](https://github.com/caiocesarvl/fixa/releases/latest)** · [Sitio web y comparación con otros correctores](https://caiocesarvl.github.io/fixa/?lang=es) · [Guía paso a paso con GIF (Gemini y Ollama)](https://caiocesarvl.github.io/fixa/?lang=es#instalar)

![Ejemplo de Fixa corrigiendo un texto en Chrome](https://caiocesarvl.github.io/fixa/exemplo-es.gif)

![Windows: Ctrl + Alt + K](https://caiocesarvl.github.io/fixa/windows-es.gif)

Corrige y reescribe textos con la IA que elijas: **Gemini** (tiene nivel gratuito), **Claude**, **OpenAI**, **Mistral** o un **modelo local** en tu ordenador (Ollama o LM Studio). El texto va directo de tu ordenador al proveedor elegido; no hay ningún servidor de Fixa en medio.

Son dos partes:
- **Windows:** selecciona texto en cualquier programa y pulsa **Ctrl + Alt + K** (corregir) o **Ctrl + Alt + J** (menú: corregir, formal, más corto, más simple, traducir).
- **Chrome:** sugiere correcciones sola en los sitios que elijas y funciona con el clic derecho en cualquier sitio.

## Qué IA elegir

| Proveedor | Coste | Privacidad |
|---|---|---|
| **Ollama / LM Studio** (local) | Gratis | El texto **no sale de tu ordenador**. Necesita un PC razonable (ayudan 16 GB de RAM). |
| **Gemini** | Nivel gratuito | En el nivel gratuito, Google puede usar tus textos y **pueden leerlos revisores humanos**. |
| **Claude** (Anthropic) | Pago por uso, céntimos al mes | No usa los textos de la API para entrenar. |
| **OpenAI** | Pago por uso | No usa los textos de la API para entrenar. |
| **Mistral** | Pago por uso | Empresa europea (RGPD). En la API de pago, no usa los textos para entrenar. |
| **Otro compatible con OpenAI** | Varía | Tu propio servidor, vLLM, llama.cpp, Groq, OpenRouter… |

Con cualquier proveedor, los sitios de bancos, gobierno, contraseñas y salud de la lista quedan **bloqueados**, igual que los textos en los que se detecta un CPF, un SSN, una tarjeta o un IBAN. Ningún detector es perfecto: revisa antes de enviar algo confidencial.

### Dónde conseguir la clave
- **Gemini:** aistudio.google.com > **Get API key**. No actives la facturación si quieres seguir en el nivel gratuito.
- **Claude:** platform.claude.com > API keys.
- **OpenAI:** platform.openai.com > API keys.
- **Mistral:** console.mistral.ai > API keys.
- **Local:** no hace falta clave. Instala [Ollama](https://ollama.com) y descarga un modelo (`ollama pull gemma4:e4b`), o abre [LM Studio](https://lmstudio.ai), carga un modelo y activa el servidor local.

## Instalar en Windows
Extrae el zip en una carpeta fija y haz doble clic en **Instalar-Install.cmd**. O, en PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\instalar.ps1
```

Fixa se abre con Windows, aparece en el menú Inicio y muestra la ventana **Fixa - configurar** para elegir la IA y pegar la clave. La clave se guarda cifrada (`chave*.dat`) y solo tu cuenta de Windows puede leerla.

- **Cambiar la IA, los atajos, el idioma o tu estilo:** menú Inicio > **Fixa - configurar**.
- **Desinstalar:** `powershell -ExecutionPolicy Bypass -File .\instalar.ps1 -Remover`.
- **Botón del ratón:** en el programa del ratón (Logi Options+, G HUB, Redragon), asigna un botón a **Ctrl + Alt + K** o **Ctrl + Alt + J**.

## Instalar en Chrome
1. En `chrome://extensions`, activa el **Modo de desarrollador** (déjalo activado).
2. Haz clic en **Cargar descomprimida** y elige la carpeta `chrome-extensao\dist`. Ya viene lista en el zip.
3. Haz clic en el guacamayo de la barra de Chrome > **Abrir opciones**. Elige la IA, pega la clave y haz clic en **Probar conexión**.

En Chrome, la clave se queda solo en ese navegador, sin cifrado propio.

## Cómo se usa
- **En los sitios automáticos** (Gmail, WhatsApp Web y LinkedIn, por defecto), deja de escribir 2 segundos y aparece la sugerencia con **Aplicar** e **Ignorar**.
- **En cualquier sitio**, selecciona el texto y usa el clic derecho > **Fixa**, o **Ctrl + Shift + Espacio**.
- **Tono por sitio, palabras protegidas, historial y resumen semanal:** en las opciones.
- **Traducir:** entre tu idioma y otro que elijas, de 18. La corrección siempre mantiene el idioma del texto.
- **Interfaz:** español, inglés, portugués, alemán y francés. Sigue el idioma de Chrome y de Windows, o lo eliges en las opciones.
- **Reserva:** si la IA en la nube falla, usa Ollama o LM Studio, si están abiertos.

## Problemas comunes
- **No encuentra Ollama:** ábrelo (icono junto al reloj).
- **Ollama rechaza la extensión (error 403):** ciérralo, crea la variable de entorno `OLLAMA_ORIGINS` con el valor `chrome-extension://*` y ábrelo de nuevo.
- **Modelo local muy lento:** elige uno más pequeño, como `gemma4:e2b`.
- **Límite alcanzado:** en Gemini gratis, la cuota se renueva cada día. En los de pago, revisa el saldo.

Para cambiar el código, mira el [README en inglés](README.md#changing-the-code). Dudas o errores: [issues](https://github.com/caiocesarvl/fixa/issues) o fixa.snack022@passinbox.com.

## Licencia
MIT. Mira [LICENSE](LICENSE) y, para el código de terceros, [TERCEIROS.txt](TERCEIROS.txt).
