# NAO CogniLab

Applicazione web interattiva per lo studio di caso con il robot umanoide **NAO** su un bambino con disturbo dello spettro autistico (ASD) e ADHD. Il robot guida il bambino attraverso una batteria di esercizi cognitivi, lo incoraggia con frasi e movimenti e raccoglie dati di telemetria per l'analisi.

Progetto di tesi magistrale in psicologia clinica (studio di caso su interazione uomo-robot, antropomorfismo e potenziamento cognitivo).

> **Attenzione:** il repository contiene solo il codice dell'app. Non devono mai finire nel repository dati di bambini, file audio, CSV o archivi esportati.

---

## Indice

1. [Cosa fa l'app](#cosa-fa-lapp)
2. [Struttura del percorso](#struttura-del-percorso)
3. [Aree e rotazione dei giochi](#aree-e-rotazione-dei-giochi) · [I cinque moduli originali](#i-cinque-moduli-originali)
4. [Check-in emotivo](#check-in-emotivo)
5. [Monetine e NAO](#monetine-e-nao)
6. [Pannello del terapeuta](#pannello-del-terapeuta)
7. [Dati, telemetria e anonimizzazione](#dati-telemetria-e-anonimizzazione)
8. [Uso e installazione](#uso-e-installazione)
9. [Configurazione](#configurazione)
10. [Struttura del codice](#struttura-del-codice)
11. [Note tecniche e limiti](#note-tecniche-e-limiti)
12. [Prima di mettere il progetto su GitHub](#prima-di-mettere-il-progetto-su-github)

---

## Cosa fa l'app

- Un'unica pagina HTML, senza installazione e senza server. Funziona aperta da file o pubblicata come sito statico.
- Interfaccia in italiano, blu, con font pensati per la lettura (Lexend, Atkinson Hyperlegible, OpenDyslexic), scelta dal pannello del terapeuta.
- Il robot NAO è rappresentato da una mascotte che non parla: i messaggi sono solo testo sullo schermo. La mascotte dà feedback positivi e sblocca nuove azioni con le monetine.
- Musica di sottofondo in "Attraversa la strada" e "Aiuta NAO", e suono delle monetine (mp3 incorporati nel file).
- Ogni gioco registra eventi con marcature temporali precise (`performance.now()`), esportabili in CSV.
- Il terapeuta controlla l'app tramite un PIN a 6 cifre: sblocco di "Aiuta NAO", fine sessione, accesso ai dati e area ricercatore. Nel codice c'è solo l'impronta SHA-256 del PIN, non il PIN.
- Il bambino non vede mai dati, punteggi negativi o faccine punitive: il linguaggio è incoraggiante e i messaggi di errore sono neutri.

---

## Struttura del percorso

Il percorso ha una schermata iniziale ("Ciao! Sono NAO") e tre aree, da fare in ordine. Non c'è accesso libero ai singoli giochi.

| Area | Contenuto | Sblocco |
|---|---|---|
| **Check-in** | Domande iniziali sul proprio stato | Obbligatorio all'inizio della sessione |
| **Sezione 1 – Allenamento cognitivo** | 4 giochi, uno per area, che cambiano a ogni sessione (vedi sotto) | Dopo il check-in |
| **Sezione 2 – Aiuta NAO** | Modulo 5 (snake-path) | Sblocco con PIN del terapeuta, dopo la Sezione 1 |

Alla fine di ogni gioco dell'allenamento cognitivo compare un messaggio: "Bravo! Hai completato con successo tutti i livelli!" oppure "Andiamo al prossimo gioco! Non hai completato tutti i livelli: non preoccuparti, ci riproverai la prossima volta!". A fine sessione c'è il pulsante **Scarica dati sessione**.

Quando il bambino completa un modulo, il successivo parte con una breve spiegazione di NAO e una prova di 10 secondi, poi la schermata "Ora si inizia!" in cui il bambino tocca lo schermo per partire.

### Sessione

- Una sessione inizia al primo gioco e ha un numero progressivo (S01, S02, …).
- Durata massima configurabile (default 30 minuti). Allo scadere la sessione si chiude da sola.
- La sessione si può chiudere anche a mano con il pulsante **Concludi sessione** (codice a 4 cifre).
- Alla chiusura il progresso del bambino viene azzerato e la home torna allo stato iniziale. I dati restano nell'archivio.

---

## Aree e rotazione dei giochi

L'allenamento cognitivo ha 12 giochi divisi in 4 aree. In ogni sessione il bambino fa un gioco per area (4 giochi). Il gioco di ogni area cambia a rotazione (1°, 2°, 3°) e l'ordine delle aree si sposta di una posizione a ogni sessione. I giochi della sessione vengono fissati al check-in. La rotazione parte dalla prima sessione con questa versione, che propone solo giochi nuovi (il 2° di ogni area). Aiuta NAO resta il premio finale.

| Area | Giochi |
|---|---|
| Autocontrollo | Fase iniziale (Go/No-Go) · Stop! · Aspetta il verde |
| Attenzione selettiva | Ricerca visiva · Pesci nella corrente (Flanker) · Colori e parole (Stroop) |
| Attenzione sostenuta e divisa | Occhio al puntatore · Sentinella (CPT) · Doppio compito (Stroop + inseguimento) |
| Memoria e pianificazione | Attraversa la strada · Ricorda il percorso (Corsi) · NAO dice |

### Giochi nuovi

Tutti hanno 3 livelli di difficoltà crescente, una spiegazione di NAO e una prova di 10 secondi. Quando un livello non viene superato NAO usa frasi di incoraggiamento sempre diverse. Parametri in `LAB` nel codice.

| Gioco | Compito | Durata | Livelli |
|---|---|---|---|
| Stop! | Toccare la rana; fermarsi se diventa una mano rossa (stop-signal, 25% stop) | 1:30 | Lo stop arriva dopo 100, 200, 300 ms |
| Aspetta il verde | Aspettare il rosso, toccare appena diventa verde | 1:30 | Attesa più lunga e variabile; al 3° livello un giallo "trappola" |
| Pesci nella corrente | Indicare dove guarda il pesce centrale (Flanker) | 1:30 | Più prove incongruenti, meno tempo |
| Colori e parole | Dire se parola e colore coincidono (Stroop) | 1:30 | Dal quadrato colorato al colore dell'inchiostro, meno tempo |
| Sentinella | Toccare solo la stella gialla (CPT) | 3:00 | Più veloce, con oggetti simili |
| Doppio compito | Seguire la pallina con un dito e toccare "Uguale!" quando parola e colore coincidono | 1:30 | Pallina più veloce, parole più frequenti |
| Ricorda il percorso | Ripetere la sequenza di caselle accese (Corsi) | 3:00 | Sequenze da 3, 4, 5 caselle |
| NAO dice | Fare la mossa solo se NAO ha gli occhi verdi | 1:30 | Meno tempo per rispondere |

## I cinque moduli originali

Ogni modulo ha livelli. Per passare al livello successivo serve un'accuratezza di almeno l'80% (`masteryThreshold: 0.80`). Se il livello non viene superato, il bambino ripete lo stesso livello (sistema a checkpoint).

### Modulo 1 – Fase iniziale (Go/No-Go)
- Compaiono stimoli: il bambino tocca solo per lo stimolo "GO" e non tocca per "NOGO".
- 3 livelli con tempi di stimolo e di pausa decrescenti.
- Limite: 1 min 30 s.

### Modulo 2 – Attraversa la strada (rane)
- Canvas. Il bambino guida una rana con quattro frecce verso la sponda opposta, evitando auto e camion e salendo sui tronchi.
- 3 livelli, 5 attraversamenti per livello:
  - **Livello 1:** 2 corsie di auto, direzione verso l'alto.
  - **Livello 2:** 3 corsie (auto, tronchi, auto), direzione verso il basso. Almeno una corsia è più lenta.
  - **Livello 3:** 3 corsie di auto, poi tronchi, poi stagno con una ninfea. Direzione verso destra.
- Limite: 3 minuti.

### Modulo 3 – Occhio al puntatore (tracking)
- Un cerchio si muove sullo schermo; il bambino lo segue con il dito (livello 1).
- Livello 2: cerchi che compaiono in posizioni diverse da toccare entro un tempo.
- Livello 3: come il livello 2, con distrattori da non toccare.
- 3 blocchi da 30 secondi, totale 1 min 30 s.

### Modulo 4 – Ricerca visiva
- Griglie quadrate (3×3, 4×4, 5×5, 6×6) con celle di uguale dimensione, ognuna con un'icona.
- Il bambino trova il bersaglio indicato nel riquadro "Trova" (immagine o parola). Nel livello 4 il riquadro alterna immagine e parola.
- Limite: 3 minuti; allo scadere si passa al gioco successivo.

### Modulo 5 – Aiuta NAO (snake-path)
- Una griglia con NAO. Il bambino traccia un percorso che raccoglie tutti gli oggetti, nell'ordine indicato, senza toccare i blocchi.
- 4 livelli:
  1. Griglia 5×5, 2 oggetti.
  2. Griglia 5×5, 3 oggetti.
  3. Griglia 6×6, 3 oggetti, con blocchi da evitare.
  4. Griglia 6×6, 3 oggetti, con blocchi e un oggetto da **non** prendere.
- Dopo 3 errori il livello si ripete.

---

## Check-in emotivo

All'inizio di ogni sessione il bambino risponde a quattro passi. Senza il check-in completato i giochi restano bloccati.

1. **"Come ti senti in questo momento?"** – Benissimo / Bene / Un po' stanco / Stanco / Stanchissimo.
2. **"Ti senti un po' nervoso o arrabbiato?"** – Per niente / Un pochino / Abbastanza / Tanto / Tantissimo.
3. **"Com'è andata la scuola oggi?"** – Benissimo / Bene / Così così / Un po' male / Male.
4. **"Com'è andata la settimana fino adesso?"** – stessa scala.

Se il bambino risponde "Un po' male" o "Male" alle domande 3 e 4, NAO chiede **"Vuoi parlarne?"**. Se sceglie di parlarne, la risposta viene registrata in audio e trascritta (riconoscimento vocale italiano). Il bambino può sempre rispondere "Non ne voglio parlare" e proseguire.

Ogni risposta produce una riga di telemetria con il valore da 1 a 5. Le etichette sono in linguaggio semplice e non parlano di batterie o energia in senso tecnico.

---

## Monetine e NAO

- Ogni gioco completato dà monetine. Il totale dipende da: un bonus base per il gioco, l'accuratezza e un bonus per ogni livello completato. Il check-in dà 20 monetine.
- Le monetine si accumulano nel **salvadanaio** di NAO, con il totale nella barra in basso.
- Le monetine si salvano volta per volta (grafico nel salvadanaio, tabella nella pagina Risultati). Le volte fatte prima di questa versione (155 e 285) sono in `CONFIG.pastCoins` e si possono correggere nell'area ricercatore.
- Mosse di NAO, solo azioni che il robot vero sa fare: Saluta (100), Macarena (300), Occhi color arcobaleno (500), poi ogni 500 monetine: Riconosce gli animali, Ti tocca la spalla, Chitarra, Stella stellina, Michael Jackson, Calcia un pallone, Posa di Spiderman con suono. Le azioni bloccate mostrano il lucchetto e la soglia.
- Suono "cling!" e animazione delle monetine al guadagno.

---

## Pannello del terapeuta

Accessibile dalla barra in basso con il PIN. "Concludi sessione" ha un codice a 4 cifre separato, che può usare anche il bambino per chiudere la sessione da solo (e far partire l'invio dei risultati); Risultati, area ricercatore e "Sblocca Aiuta NAO" restano con il PIN della ricercatrice. L'area ricercatore si apre tenendo premuto il cronometro per 2 secondi, poi chiede il PIN. Per cancellare tutti i dati serve anche una parola di sicurezza; prima della cancellazione viene scaricato un backup.

- **Risultati / Archivio:** elenco delle prove per sessione, con filtri, download del CSV di una prova, di una sessione o di tutto l'archivio, e download dell'audio registrato.
- **Impostazioni:** nome del bambino e della ricercatrice (salvati solo sull'iPad, mai nel codice né nei dati), monetine delle volte precedenti, font, separatore CSV (virgola o punto e virgola, per Excel italiano), durata massima della sessione, suoni, musica.
- **Sblocco "Aiuta NAO"** e **Concludi sessione** richiedono il PIN.

---

## Dati, telemetria e anonimizzazione

### Cosa viene registrato
Ogni evento è una riga con queste colonne:

`participant_id, session_id, study_day, t_session_ms, module, phase, level, trial, event, stimulus, response, correct, rt_ms, error_type, x, y, value, notes, run_mode, run_id`

Il tempo di risposta (`rt_ms`) e gli eventi sono calcolati con `performance.now()`.

### Anonimizzazione
- Il nome del bambino compare **solo sullo schermo**. Nei dati è sostituito dal codice pseudonimo (`P01`), e nei testi esportati il nome viene sostituito con "[bambino]".
- Giorno dello studio (`study_day`) al posto della data: il giorno 0 è il primo giorno di sessione.
- Non vengono registrati user agent, modello del dispositivo, indirizzo IP o orari assoluti.
- I file esportati hanno nomi del tipo `P01_sezione1_allenamento_cognitivo_S03.csv`.

### Esportazioni
- **CSV di sezione:** scaricato a fine sezione (Sezione 1 o Sezione 2).
- **CSV di archivio:** tutte le prove, con filtri.
- **CSV telemetria completa:** tutti gli eventi.
- **Audio** delle risposte "Vuoi parlarne?" in formato del browser.

I CSV usano codifica UTF-8 con BOM, così Excel mostra correttamente le lettere accentate.

### Dove sono salvati
- Eventi: `localStorage` del browser (`naolab_rows`).
- Audio: IndexedDB del browser (`naolab_audio`).
- Impostazioni, progresso, monetine e sessioni: `localStorage` (`naolab_settings`, `naolab_progress`, `naolab_coins`, `naolab_study`).

I dati restano sul dispositivo finché non vengono esportati. Svuotare i dati del browser li cancella.

---

## Uso e installazione

### Uso locale (consigliato per le sessioni)
1. Aprire `index.html` in Chrome o Safari.
2. Il microfono (registrazione e trascrizione) richiede una pagina servita in HTTPS: in locale funziona solo dove il browser lo permette. Per le sessioni con registrazione usare la versione pubblicata in HTTPS.

### Pubblicazione statica (Cloudflare Pages)
Il pacchetto `nao_cognilab_cloudflare.zip` contiene:

- `index.html` – l'app, con meta `noindex`
- `manifest.webmanifest`, `icon-180.png`, `icon-512.png` – icona per l'iPad (aggiungi a schermata Home)
- `robots.txt` – blocca l'indicizzazione (`Disallow: /`)
- `_headers` – intestazioni di sicurezza: `Permissions-Policy: microphone=(self)`, `X-Robots-Tag: noindex`, `Referrer-Policy: no-referrer`, cache

Per pubblicare: caricare il contenuto dello zip (o la cartella) su Cloudflare Pages come sito statico, senza build.

### Su iPad
Aprire il link in Safari, poi **Condividi → Aggiungi a schermata Home**. Si apre a schermo intero come un'app.

---

## Configurazione

Tutte le impostazioni principali sono nell'oggetto `CONFIG` all'inizio dello script:

| Chiave | Significato | Default |
|---|---|---|
| `participantCode` | Codice pseudonimo usato nei dati | `P01` |
| `pastCoins` | Monetine delle volte fatte prima di questa versione | `[155, 285]` |
| `sessionMinutes` | Durata massima della sessione (0 = nessun limite) | `30` |
| `masteryThreshold` | Soglia di accuratezza per passare di livello | `0.80` |
| `practiceMs` | Durata della prova iniziale | `10000` |
| `gng`, `frog`, `track`, `search`, `snake` | Parametri dei moduli (durate, livelli, velocità, griglie) | vedi codice |

Le monetine sono definite in `COINS`, le azioni di NAO in `NAO_MOVES`. PIN e parola di cancellazione sono salvati come impronte SHA-256 (`PIN_HASH`, `WIPE_HASH`).

---

## Struttura del codice

Il file è unico (HTML + CSS + JavaScript). Lo script è diviso in sezioni numerate:

| Sezione | Contenuto |
|---|---|
| 1–4 | Configurazione, stato, utilità |
| `Settings`, `Sfx`, `Music` | Impostazioni, suoni, musica dei giochi |
| `Study`, `Telemetry` | Sessioni, eventi, CSV |
| `Progress`, `Coins` | Sblocchi e monetine |
| `runGNG`, `runFrog`, `runTrack`, `runSearch`, `runSnake` | I cinque moduli |
| `SECTIONS`, `runSection1`, `runSection2`, `runSingle` | Flusso delle sezioni |
| `runCheckin` | Check-in emotivo e registrazione |
| `Archive`, `ResultsUI` | Archivio e pannello risultati |
| `endSession` | Chiusura sessione |

Nel codice, i commenti in italiano spiegano ogni parte.

---

## Note tecniche e limiti

- **Font incorporati:** Lexend, Atkinson Hyperlegible e OpenDyslexic sono inclusi in forma base64, quindi l'app funziona anche offline. Le licenze sono OFL (SIL Open Font License).
- **Nessuna voce:** l'app non usa la sintesi vocale.
- **Riconoscimento vocale:** usa `webkitSpeechRecognition` (Chrome, Safari). Su browser che non lo supportano la trascrizione non viene salvata, ma l'audio sì.
- **Registrazione:** `MediaRecorder` richiede HTTPS (o localhost).
- **Archiviazione locale:** i dati sono legati al browser e al dispositivo. Non c'è sincronizzazione tra dispositivi: per consolidare i dati, esportare i CSV a ogni sessione.
- **Account opzionali:** l'app può predisporre un archivio su database con account, ma nella versione locale non è attivo.
- **Non testato su tutti i dispositivi:** i test automatici sono stati fatti con Chromium. La prova su iPad e Mac reale va fatta prima dell'uso con il bambino.

---

## Protezione e invio dei dati

- **App protetta da codice.** `index.html` contiene l'app cifrata (AES-GCM 256, chiave da PBKDF2-SHA256 con 600.000 iterazioni). Senza il codice si vede solo il tastierino: né il gioco né il suo codice. Il file in chiaro **non va mai caricato** nel repository. Per rigenerare `index.html` dopo una modifica: `node strumenti/proteggi.mjs <app_in_chiaro.html> <codice> index.html`. Il codice non va scritto nel repository.
- **Invio cifrato a fine sessione.** A ogni fine sessione (anche per tempo scaduto) l'app cifra sull'iPad il CSV della sessione con la chiave pubblica della ricercatrice (RSA-OAEP 3072 + AES-GCM 256) e lo manda a uno script Google Apps Script sul suo account, che lo inoltra alla sua Gmail come allegato `.naolab`. Né Google né la casella di posta possono leggerlo. Se manca internet, la sessione resta da inviare e l'app riprova all'apertura successiva.
- **Aprire i dati.** I file `.naolab` si aprono con la pagina offline "Decifra dati NAO" e la chiave privata (protetta da passphrase), che restano solo sul computer della ricercatrice.
- Indirizzo dello script e chiave pubblica: `CONFIG.sendUrl` e `CONFIG.publicKey`, oppure nell'area ricercatore.

---

## Prima di mettere il progetto su GitHub

Il codice attuale contiene dati da proteggere. Prima di qualsiasi push:

1. **Rendere il repository privato.** Anche con il solo codice, il nome del bambino è nel file.
2. **Il nome del bambino non va mai nel codice:** si inserisce nell'area ricercatore e resta solo sull'iPad.
3. **Il PIN non va mai scritto in chiaro** nel codice né nel README: nel codice c'è solo la sua impronta.
4. **Non committare mai** CSV, file audio, esportazioni o l'archivio del browser.
5. Aggiungere un `.gitignore` con `*.csv`, `*.webm`, `*.mp4`, `*.zip` (se contiene dati), `*.log`.
6. Verificare con `grep -i` che nel repository non compaiano il nome del bambino né altri dati personali prima del primo commit.

Per la pubblicazione su GitHub con questa struttura:
```
nao-cognilab/
├── README.md
├── index.html
├── manifest.webmanifest
├── icon-180.png
├── icon-512.png
├── robots.txt
├── _headers
└── .gitignore
```

---

## Stato del progetto

Versione attuale: sezioni 1–2 complete (la Home ha solo check-in, allenamento cognitivo e Aiuta NAO, in ordine), check-in emotivo con registrazione, monetine e NAO, sessioni con limite di tempo, anonimizzazione dei dati, esportazione CSV, archivio in app.

Da fare:
- Verificare il pacchetto Cloudflare su dispositivo reale (iPad e Mac).
- Confermare con la ricercatrice le formulazioni del check-in e la soglia di accuratezza.
- Predisporre il modulo di consenso informato per la registrazione vocale.

---

## Note

Il progetto è sviluppato per uso di ricerca. I dati dei partecipanti vanno trattati secondo il consenso informato, il parere del comitato etico e la normativa sulla protezione dei dati (GDPR), e non devono essere pubblicati.
