# Rateall

Cataloga e vota **anime, film, serie TV, libri e videogiochi**: voti con sfumature (7+, 8½…), classifica automatica, progresso a episodi e stagioni, suggerimenti, promemoria delle uscite e un pulsante "Cosa guardo stasera?".

**Nessun account, nessun server, nessun sito:** le tue schede restano solo sul tuo dispositivo. Vedi [privacy](web/privacy.html).

## Scarica l'app

Gli **unici download ufficiali** sono nella pagina **[Releases](../../releases/latest)** di questo repository. Diffida di copie trovate altrove.

| Sistema | File | Note |
|---|---|---|
| **macOS** 12+ (Apple Silicon e Intel) | `Rateall-macOS.zip` | Trascina Rateall in Applicazioni. Prima apertura: clic destro → **Apri** → **Apri** (l'app non è notarizzata). Se serve: `xattr -dr com.apple.quarantine /Applications/Rateall.app` |
| **Windows** 10/11 | `Rateall-Windows-….exe` | Installer o versione portatile. Se compare "Windows ha protetto il PC": **Ulteriori informazioni → Esegui comunque** (l'app non è firmata). |
| **Android** 7+ | `Rateall-Android.apk` | Apri il file dal telefono e consenti l'installazione da questa origine. |

iPhone e iPad non sono supportati (richiederebbero l'App Store e un account Apple Developer a pagamento).

## Come si usa

- **+ Aggiungi Scheda**: scegli la categoria, scrivi il titolo, premi **Cerca Info** per copertina e generi.
- **🎙️ (in basso a sinistra)**: aggiungi molti titoli insieme con voce, testo o foto.
- **🎲**: suggerimenti. **🔔**: uscite di nuove stagioni. **⚙️**: categorie, backup, tema.
- **Backup**: ⚙️ → *Esporta backup* salva un file `.json` (su Android si apre il menu Condividi); *Importa backup* lo ricarica. Fallo ogni tanto: i dati sono solo su questo dispositivo.
- **✨ Gemini (facoltativo)**: serve una tua chiave gratuita di Google AI Studio (⚙️ → Ricerca intelligente). Sblocca dettatura, lettura di foto e ricerca più precisa.

### Notifiche con l'app chiusa (solo Mac, facoltativo)

```
macos/background-check.sh on      # attiva: all'accensione del Mac e ogni ora
macos/background-check.sh off     # disattiva
```
Su Windows e Android le uscite si controllano solo mentre l'app è aperta.

## Arrivi da Stellario?

1. Nella vecchia app: ⚙️ → *Esporta backup*.
2. Installa Rateall e usa ⚙️ → *Importa backup*.
3. Facoltativo (Mac): `macos/rimuovi-stellario.sh` toglie la vecchia app e il suo controllo in background.

## Per chi sviluppa

```
web/          l'app (HTML + JavaScript, nessuna dipendenza): è il cuore di tutte le versioni
macos/        involucro nativo Mac (Swift + WebKit)
desktop/      involucro Windows (Electron)
android-app/  involucro Android (Capacitor)
tools/        script condivisi
```
- **Mac** (serve Xcode o gli Strumenti da riga di comando): `macos/build.sh 1.0.0` → `dist/Rateall-macOS.zip`
- **Windows**: `tools/prepara-web.sh desktop/web && cd desktop && npm install && npm run dist`
- **Android** (Node 20, Java 21, Android SDK): `android-app/prepara.sh 1.0.0 1` poi `cd android-app/android && ./gradlew assembleDebug`
- **Pubblicare una versione**: `git tag v1.0.1 && git push --tags`. GitHub Actions costruisce le tre app e le allega alla Release.
- **Firma Android (consigliata)**: crea una chiave una volta sola (`keytool -genkeypair -v -keystore rateall.jks -alias rateall -keyalg RSA -keysize 2048 -validity 10000`), tienila al sicuro **fuori dal repository** e salvala nei *Secrets* del repository: `ANDROID_KEYSTORE_BASE64` (`base64 -i rateall.jks`), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`. Senza queste, l'APK è firmato in modalità debug e gli aggiornamenti futuri richiederanno di disinstallare la versione precedente. Se perdi la chiave non potrai più aggiornare l'app.
- Dopo la prima build locale, aggiungi al repository i file `package-lock.json` di `desktop/` e `android-app/` per bloccare le versioni delle dipendenze.
- Per distribuire senza avvisi servono firma e notarizzazione Apple e un certificato Windows: non inclusi.

## Esonero di responsabilità

Rateall è fornito **"così com'è" (as is)**, senza garanzie di alcun tipo. L'autore non risponde di perdite di dati o danni derivanti dall'uso. I dati sono solo sul tuo dispositivo: fai i backup. Le funzioni ✨ usano **intelligenza artificiale** (Google Gemini) con una chiave tua: i contenuti inviati vanno a Google e le risposte possono contenere errori. Non è affiliato né approvato da Google, Apple, Microsoft, MyAnimeList, AniList, Kitsu, TVMaze, Valve o altri servizi citati.

## Sicurezza

Nessuna chiave del programmatore è nel codice né nella cronologia Git. Per segnalare una vulnerabilità usa la scheda **Security → Report a vulnerability** del repository (privata). Per tutto il resto apri una Issue.

## Licenza

[Apache License 2.0](LICENSE). **Autore originale: Elio** (vedi [NOTICE](NOTICE)): chi riusa il codice deve mantenere la nota di copyright e il NOTICE, indicare le modifiche e non usare il nome e il logo "Rateall". Copertine, marchi e dati provengono da servizi di terzi e restano dei rispettivi titolari; non sono inclusi nel repository. Vedi [privacy](web/privacy.html), [cookie](web/cookie.html) e [termini](web/terms.html).

## Verifica dei file scaricati

Ogni release contiene il file SHA256SUMS.txt con il codice di controllo di ogni file. Per verificare un download su Mac, apri il Terminale nella cartella del file e scrivi:

    shasum -a 256 Rateall-macOS.zip

Su Windows (PowerShell):

    certutil -hashfile Rateall-Windows-1.0.2.exe SHA256

Il codice deve essere identico a quello scritto in SHA256SUMS.txt. Se è diverso, non installare il file.
