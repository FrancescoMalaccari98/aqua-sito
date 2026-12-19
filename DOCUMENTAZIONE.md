# Aqua — Documentazione del sito

Documentazione tecnica del sito di **Aqua cocktail bar** (Corso Umberto I, 31 · Civitanova Marche):
com'è fatto, come si aggiorna e come si pubblica su **Aruba Hosting Linux (hosting condiviso)**.

Cosa manca ancora per andare online (dati, decisioni, passaggi tecnici): vedi
[CHECKLIST-MESSA-ONLINE.md](CHECKLIST-MESSA-ONLINE.md).

Aggiornata al 25/11/2026.

---

## Indice

1. [In breve](#1-in-breve)
2. [Le pagine](#2-le-pagine)
3. [Struttura delle cartelle](#3-struttura-delle-cartelle)
4. [Come funziona](#4-come-funziona)
5. [Aggiornare i contenuti](#5-aggiornare-i-contenuti)
6. [Sviluppo e prove sul computer](#6-sviluppo-e-prove-sul-computer)
7. [Pubblicazione su Aruba Hosting Linux](#7-pubblicazione-su-aruba-hosting-linux)
8. [Il file .htaccess](#8-il-file-htaccess)
9. [Controlli dopo la pubblicazione](#9-controlli-dopo-la-pubblicazione)
10. [Aggiornamenti successivi](#10-aggiornamenti-successivi)
11. [Problemi frequenti](#11-problemi-frequenti)

---

## 1. In breve

- È un **sito statico**: solo file HTML, CSS, JavaScript, immagini, video e font.
  **Niente database, niente PHP, niente installazioni**: basta copiare i file sul server.
- **Nessuna fase di compilazione**: i file nella cartella del progetto sono già quelli da pubblicare.
- **Nessun servizio esterno**: font, foto e video sono serviti dal sito stesso. Non ci sono cookie,
  statistiche, mappe incorporate o contenuti social incorporati (solo semplici link a Google Maps e Instagram).
- I **contenuti che cambiano spesso** (carta dei drink, menu food, foto) stanno in file di testo nella
  cartella `data/`, modificabili senza toccare il codice.
- Funziona con i browser moderni (Chrome, Safari, Firefox, Edge, anche su iPhone e Android).

---

## 2. Le pagine

| File | Indirizzo | Contenuto |
|---|---|---|
| `index.html` | `/` | Home: copertina con video, conto alla rovescia per l'apertura, Filosofia, Il rito, citazione, Il bar, Dove siamo (orari, contatti), menu di navigazione |
| `menu.html` | `/menu` | **Carta dei drink** (pagina del QR code): Signature, Pre dinner, After dinner, Gin tonic, Alcol free, Vini, Champagne, Amari e distillati, Caffetteria, Pasticceria |
| `food.html` | `/food` | **Menu food** (piatti e, con il suo titoletto, il Salato) |
| `privacy.html` | `/privacy` | Informativa privacy e cookie policy |
| `404.html` | qualsiasi indirizzo inesistente | Pagina "non trovata" con il ritorno al sito |
| `carta.html` | `/carta.html` (vecchio) | Solo un ponte verso `/menu`, per i vecchi link (conserva la sezione, es. `#vini`) |

**Indirizzi senza `.html`** (richiesta del 30/11): le pagine si aprono come `www.dominio.it/menu`,
`/food`, `/privacy`. I link interni sono già scritti così. Funziona su Aruba (regole nel `.htaccess`,
capitolo 8) e sul computer con il server di prova (6.2).
I vecchi indirizzi (`/carta.html`, `/menu.html`, `/food.html`, `/index.html`…) portano ai nuovi con un
reindirizzamento permanente; la sezione dopo il `#` resta (`/carta.html#vini` → `/menu#vini`).

File di servizio, anch'essi da pubblicare:

| File | A cosa serve |
|---|---|
| `manifest.webmanifest` | Nome e icone quando il sito viene aggiunto alla schermata Home del telefono |
| `robots.txt` | Indicazioni per i motori di ricerca e posizione della sitemap |
| `sitemap.xml` | Elenco delle pagine per Google |

---

## 3. Struttura delle cartelle

```
aqua-sito/
├── index.html              Home
├── menu.html               Carta dei drink (indirizzo /menu)
├── carta.html              Vecchio indirizzo della carta: porta a /menu
├── food.html               Menu food (indirizzo /food)
├── privacy.html            Privacy e cookie
├── 404.html                Pagina non trovata
├── manifest.webmanifest    Icona/nome per la schermata Home
├── robots.txt              Motori di ricerca
├── sitemap.xml             Elenco pagine per Google
├── .htaccess               Configurazione del server Apache (Aruba), vedi capitolo 8
│
├── data/                   CONTENUTI MODIFICABILI (file di testo)
│   ├── menu.properties     Carta dei drink
│   ├── food.properties     Menu food
│   └── foto.properties     Quale foto/video compare in ogni punto del sito
│
└── assets/                 RISORSE DEL SITO
    ├── css/
    │   ├── style.css       Tutto lo stile del sito
    │   └── fonts.css       Dichiarazione dei font
    ├── js/
    │   ├── main.js         Funzioni della home (intro, video, orari, conto alla rovescia…)
    │   ├── menu.js         Il menu di navigazione (home, carta e menu food)
    │   ├── carta.js        Carta e menu food: barra delle categorie, scorrimento, aggiornamento dai .properties
    │   ├── carta-render.js Come un file .properties diventa HTML (usato dal browser e da genera-html.js)
    │   └── properties.js   Legge i file .properties
    ├── fonts/              Cormorant Garamond e Manrope (.woff2), serviti dal sito
    ├── img/                Foto del sito
    ├── video/              Video della copertina (formati H.264 e HEVC, desktop e mobile)
    ├── icons/              Icone dei bicchieri e del menu, icone dell'app (192/512 px, Apple)
    ├── brand/logo.svg      Logo AQUA e stemma Q
    └── favicon.svg         Icona della scheda del browser

deploy/crea-pacchetto-aruba.sh   Crea il pacchetto aqua-aruba.zip da caricare su Aruba (non è parte del sito)
deploy/genera-html.js            Scrive carta e menu food nelle pagine dai file .properties (vedi 4.3)
deploy/server-locale.py          Server per provare il sito sul computer, con gli indirizzi senza .html (6.3)
.githooks/pre-commit             Esegue genera-html.js prima di ogni commit
.github/workflows/               Controllo a ogni push sul repository: pagine aggiornate rispetto ai .properties
```

Nella cartella del progetto ci sono anche **file di lavoro che non fanno parte del sito** e non vanno
pubblicati (vedi [7.4](#74-cosa-contiene-il-pacchetto-e-cosa-no)).

---

## 4. Come funziona

### 4.1 Contenuti dai file `.properties`

I file in `data/` sono semplici file di testo nel formato `chiave = valore`; le righe che iniziano con `#`
sono commenti. All'apertura della pagina, `assets/js/properties.js` li scarica e li legge:

- `carta.js` costruisce **la carta** da `data/menu.properties` e **il menu food** da `data/food.properties`
  (la pagina indica quale file usare con l'attributo `data-source`). Le due pagine contengono già la
  carta scritta in HTML, generata dagli stessi file: vedi [4.3](#43-la-carta-scritta-nelle-pagine);
- `main.js` e `carta.js` prendono da `data/foto.properties` il percorso di ogni foto e video.

Ogni file contiene in cima le istruzioni per modificarlo. Vanno salvati in **UTF-8** (per lettere
accentate e simbolo €).

### 4.2 La carta e il menu food

Per ogni voce si possono scrivere: `nome`, `ingredienti`, `prezzo`, `bicchiere` (icona: coppa, martini,
calice, flute, tumbler, highball) e `gruppo` (titoletto interno, usato per le famiglie dei gin).
Le categorie compaiono come schede in alto nell'ordine della riga `categorie`; con una sola categoria
(il menu food) la barra delle schede non compare.

Un valore uguale per tutta una categoria si scrive una volta sola: `categoria.ID.prezzo`,
`categoria.ID.prezzo.bottiglia` o `categoria.ID.bicchiere` valgono per ogni voce che non ha il proprio
(oggi: signature tutte a 12 €, gin tonic tutti nel tumbler alto, vini a 6 € al calice salvo i Franciacorta a 8 € e lo Chablis a 10 €).
Se una voce ha sia `prezzo` (calice) sia `prezzo.bottiglia`, la categoria mostra **due colonne di
prezzi**, calice e bottiglia, con le loro icone in cima (oggi i Vini). Un vino solo in bottiglia ha
`prezzo = -`: la colonna del calice resta vuota (oggi il Crémant).
Con `categoria.ID.gruppi = titoli` i titoletti dei gruppi (`gruppo`) hanno lo stesso stile dei titoli
delle categorie della carta, come "After dinner" (oggi "Salato" nel menu food).

Per passare da una categoria all'altra, oltre alle schede:
- **sul telefono** si scorre col dito sulla carta: verso sinistra si va alla categoria successiva
  (es. da Pre dinner ad After dinner), verso destra alla precedente. I gesti verticali, quelli sulla
  barra delle schede e quelli che partono dal bordo dello schermo (riservati al "torna indietro" del
  browser) vengono ignorati;
- **sul computer** si usano i tasti freccia **→** e **←**.

Le stesse categorie compaiono anche nel **menu del sito**, sotto "La carta" (lette da
`data/menu.properties`, quindi sempre allineate alla carta): sul telefono si aprono toccando "La carta",
sul computer passando sopra "La carta" nell'intestazione. Ogni voce porta direttamente alla sua sezione.

Il pulsante **"Il sito"** in alto nella carta e nel menu food apre il **menu di navigazione del sito
sopra la pagina, senza lasciarla** (su telefono e su computer); la ✕ in alto lo richiude. Da lì:
le sezioni della carta portano alla sezione (se si è già nella carta, senza ricaricare la pagina);
Filosofia, Il rito, Il bar e Dove siamo aprono la home direttamente su quella sezione
(`./#rito` ecc., senza l'intro). Il menu delle due pagine è scritto in `menu.html` e
`food.html`: se cambiano le voci del menu della home, vanno cambiate anche lì.
Il menu (apertura, chiusura, sezioni della carta) è gestito da `assets/js/menu.js`, lo stesso file per
home, carta e menu food. `./#menu` apre ancora la home con il menu aperto.

La riga degli ingredienti si adatta alla larghezza: 16 px su computer (su una riga), almeno 14 px su
telefono (le ricette lunghe vanno a capo).

### 4.3 La carta scritta nelle pagine

I file `.properties` restano **l'unico posto in cui si gestiscono prodotti e prezzi**. Da questi file lo
script `deploy/genera-html.js` scrive in anticipo nelle pagine tutto il contenuto, così **motori di
ricerca, anteprime social e browser senza JavaScript leggono la carta completa** (prima vedevano una
pagina vuota):

- `menu.html` e `food.html`: barra delle categorie, tutte le voci con ingredienti e prezzi, legenda dei
  bicchieri, foto di sfondo e la carta come **dati strutturati per Google** (`schema.org/Menu`, con
  sezioni, voci e prezzi);
- `index.html`, `menu.html`, `food.html`: le categorie sotto "La carta" nel menu del sito.

L'HTML viene da `assets/js/carta-render.js`, **lo stesso codice che usa il browser**: le due versioni
non possono differire. Nelle pagine le parti generate sono segnate dal commento *"scritto da
deploy/genera-html.js… non modificare a mano"* e dall'attributo `data-generato` (un'impronta dell'HTML).

**Con JavaScript attivo** `carta.js` rilegge comunque il file `.properties`: se ottiene esattamente
l'HTML già presente (stessa impronta) non tocca la pagina, quindi niente contenuti doppi, niente
"salti" e animazioni identiche; se il file è cambiato e la pagina non è ancora stata rigenerata,
ridisegna la carta dal file, che resta sempre il riferimento. Se il file non si raggiunge, resta
la carta già scritta nella pagina.

**Quando si rigenera** (serve [Node.js](https://nodejs.org), solo sul computer, non sul server):

| Quando | Cosa succede |
|---|---|
| A ogni **commit** | `.githooks/pre-commit` esegue lo script e aggiunge al commit le pagine aggiornate. Va attivato **una volta per computer**, dalla cartella del progetto: `git config core.hooksPath .githooks` |
| Creando il **pacchetto per Aruba** | `deploy/crea-pacchetto-aruba.sh` rigenera le pagine nel pacchetto dai `.properties` del pacchetto |
| A ogni **push su GitHub** | il controllo *"Controllo carta nelle pagine"* (`.github/workflows/`) verifica che le pagine siano aggiornate; se un `.properties` viene modificato senza rigenerare (es. dal sito di GitHub) il controllo fallisce e GitHub manda un'email. Il sito funziona comunque (il browser ridisegna dal file); per sistemare basta eseguire lo script e fare commit |
| A mano | `node deploy/genera-html.js` (scrive le pagine) · `node deploy/genera-html.js --check` (non cambia nulla, dice se una pagina è da aggiornare) |

**Un futuro gestionale PHP/MySQL** non è limitato da questa soluzione: il server può restituire i dati
nello stesso formato `.properties` da un indirizzo indicato in `data-source` (es.
`data-source="api/carta.php"`), oppure scrivere l'HTML direttamente in PHP con la stessa struttura
(classi e attributi di `carta-render.js`): senza `data-generato` il browser si limita a ridisegnare dai
dati. In quel caso la generazione in anticipo diventa facoltativa.

### 4.4 La home

`assets/js/main.js` gestisce:

- **intro** con il logo (solo alla prima apertura nella sessione);
- **video della copertina**: sceglie il formato HEVC (più leggero) se il browser lo supporta,
  altrimenti H.264; versione desktop o mobile in base allo schermo. Se il video non può partire
  (risparmio dati, animazioni ridotte) mostra la foto del drink finito;
- **intestazione** che si nasconde scorrendo verso il basso e ricompare salendo;
- **arrivo su una sezione** da un'altra pagina (`./#rito` ecc.);
- **animazioni di comparsa** delle sezioni;
- **conto alla rovescia** fino all'apertura (giovedì 3/12/2026 ore 18:00; data e ora in `index.html`, attributo `data-countdown`); finita l'attesa scompare;
- **stato "aperto/chiuso"** calcolato sugli orari, sempre nell'ora italiana;
- **anno** nel piè di pagina.

### 4.5 Versioni dei file (`?v=…`)

Nelle pagine i fogli di stile e gli script sono richiamati con un numero di versione, per esempio
`assets/css/style.css?v=47`. Quando si modifica un file CSS o JS bisogna **aumentare quel numero in
tutte le pagine** che lo usano (`?v=48`): così i browser scaricano la versione nuova invece di usare
quella vecchia in memoria. Lo stesso vale per una foto o un video sostituiti mantenendo lo stesso nome
(vedi le istruzioni in `data/foto.properties`).

| File | Pagine che lo richiamano |
|---|---|
| `assets/css/style.css` | tutte e 5 le pagine HTML |
| `assets/css/fonts.css` | tutte e 5 le pagine HTML |
| `assets/js/carta.js` | `menu.html`, `food.html` |
| `assets/js/main.js` | `index.html` |
| `assets/js/menu.js`, `assets/js/properties.js`, `assets/js/carta-render.js` | `index.html`, `menu.html`, `food.html` |
| `assets/icons/bicchieri.svg` | `index.html` e `assets/js/carta.js` |

### 4.6 Pagina 404

`404.html` contiene un piccolo script che fa puntare tutti i collegamenti alla radice del sito,
così grafica e link funzionano anche quando la pagina compare a un indirizzo profondo
(es. `/cartella/inesistente`).
Su Aruba va attivata con il file `.htaccess` (vedi [capitolo 8](#8-il-file-htaccess)).

### 4.7 Privacy

Il sito non usa cookie né archivi del browser per tracciare: usa solo la memoria di sessione per
ricordare che l'intro è già stata vista. La pagina `privacy.html` lo spiega.

---

## 5. Aggiornare i contenuti

| Cosa | Dove | Note |
|---|---|---|
| Drink, prezzi, ingredienti, bicchieri | `data/menu.properties` | Istruzioni in cima al file. Le pagine si aggiornano da sole al commit (vedi [4.3](#43-la-carta-scritta-nelle-pagine)) |
| Menu food | `data/food.properties` | Istruzioni in cima al file. Come sopra |
| Foto e video | `data/foto.properties` + file in `assets/img` / `assets/video` | Dimensioni consigliate indicate per ogni foto; JPG sotto 500 KB. La foto di copertina della home è scritta anche in `index.html` (per farla comparire subito): se la si cambia, aggiornarla in entrambi i punti |
| Orari di apertura | **3 punti**: tabella "Orari" in `index.html`; costante `HOURS` in `assets/js/main.js` (calcolo aperto/chiuso); `openingHoursSpecification` nei dati strutturati in cima a `index.html` | Vanno cambiati tutti e tre insieme |
| Giorni con orari speciali (es. serata di apertura, festività) | costante `SPECIAL` in `assets/js/main.js` (data → orari) e `specialOpeningHoursSpecification` nei dati strutturati di `index.html` | Oggi: giovedì 3/12/2026, 18:00–02:00 |
| Data dell'apertura | `index.html`: attributo `data-countdown` e testo "Apertura…" (anche la riga sotto la tabella degli orari) | Dopo l'apertura il conto alla rovescia e gli avvisi spariscono da soli |
| Telefono, email | `index.html`, sezione "Dove siamo" (`#contatti`) | **Oggi non ci sono**: il blocco "Scriveteci" è tolto; c'è un commento nel punto in cui rimetterlo (link `tel:` e `mailto:`). Il pacchetto per Aruba avvisa finché manca il telefono |
| Instagram | `index.html`, sezione "Dove siamo", e `sameAs` nei dati strutturati | `@aqua_cvt` |
| Testi della home | `index.html` | |
| Privacy | `privacy.html` | Titolare AQUA S.R.L., sede ed email per la privacy compilati (1/12); hosting Aruba S.p.A. |

Dopo ogni modifica conviene provare il sito in locale (vedi [6.2](#62-provare-il-sito-sul-proprio-computer)).

---

## 6. Sviluppo e prove sul computer

Il sito è pubblicato **solo su Aruba** (`https://www.aquacivitanova.it`). GitHub Pages è stato
disattivato il 2/12/2026: il repository su GitHub resta come archivio delle versioni.

**Come si lavora, per ogni modifica:**
1. si modifica il progetto e lo si **prova sul computer** (6.3);
2. si salva su Git (commit su `devops`, poi merge in `main`): l'hook riscrive carta e menu food nelle pagine;
3. si **ricrea lo zip** con `deploy/crea-pacchetto-aruba.sh` (capitolo 7) e lo si carica su Aruba;
4. si **svuota la HiSpeed Cache** dal pannello Aruba (7.5).

### 6.1 Branch

- **`devops`**: sviluppo, si lavora qui.
- **`main`**: versione approvata, quella da cui si crea lo zip; si aggiorna facendo merge di `devops` in `main`.

### 6.2 Provare il sito sul proprio computer

Il sito va aperto da un piccolo server locale (aprendo direttamente il file `index.html` il browser
blocca il caricamento dei file `.properties`). Dal Terminale, nella cartella del progetto:

```bash
python3 deploy/server-locale.py
```

Come Aruba, apre le pagine senza `.html` (`/menu`, `/food`, `/privacy`) e mostra la pagina 404
per gli indirizzi inesistenti.

poi aprire `http://localhost:8080/`. Per fermarlo: `Ctrl+C`.

---

## 7. Pubblicazione su Aruba Hosting Linux

Il sito non richiede PHP né database: va bene **qualsiasi piano Hosting Linux** di Aruba.
I file si caricano via **FTP** (consigliato FileZilla) o con il **File Manager** del pannello Aruba.

Il dominio è **`www.aquacivitanova.it`** (Aruba Hosting Linux, acquistato l'1/12/2026).

### 7.1 Cosa serve

- Il **dominio** con l'**Hosting Linux** attivo su Aruba.
- Le **credenziali FTP**: le trovi nell'Area Clienti / pannello di controllo Aruba
  (host `ftp.aquacivitanova.it`, utente nel formato `1234567@aruba.it`, password).
  Se il servizio è "Hosting Windows + Linux", per lo spazio Linux l'host è `ftplnx.aquacivitanova.it`.
- Un client FTP, per esempio **FileZilla** (gratuito, Mac e Windows).
- **Node.js** sul computer che crea il pacchetto (per scrivere la carta nelle pagine, vedi 4.3);
  sul server Aruba non serve.
- Il **certificato SSL** attivo sul dominio (per l'indirizzo `https://`): si attiva/verifica dal
  pannello Aruba. Il sito funziona anche senza, ma il browser lo segnala come "non sicuro".

### 7.2 Prima di caricare: completare i contenuti

Queste modifiche si fanno nei file del progetto (sul branch `devops`, poi merge in `main`), **prima**
di creare il pacchetto:

**1. Completare i contatti** in `index.html` (telefono, email, link Instagram reale).

**2. `privacy.html`** è completa (titolare AQUA S.R.L., sede, email, hosting Aruba S.p.A., posta
Italiaonline): va aggiornata solo se cambiano questi dati.

Il file `.htaccess` è già pronto nel progetto (vedi [capitolo 8](#8-il-file-htaccess)).

### 7.3 Creare il pacchetto per Aruba

Il pacchetto si crea con uno script che copia **solo** i file del sito pubblico in un file
**`aqua-aruba.zip`**, nella cartella del progetto. Lo zip **non va su Git** (è escluso con `.gitignore`):
si ricrea ogni volta che serve. Dal Terminale, nella cartella del progetto:

```bash
deploy/crea-pacchetto-aruba.sh
```

Lo script:

1. copia nel pacchetto i file elencati al punto 7.4, senza i file di sistema del Mac;
2. esclude i file "calice" (video precedente della copertina, circa 26 MB) se `data/foto.properties`
   non li usa;
3. **scrive carta e menu food nelle pagine** dai file `.properties` del pacchetto
   (`deploy/genera-html.js`, vedi [4.3](#43-la-carta-scritta-nelle-pagine));
4. usa il dominio già scritto nel progetto (`www.aquacivitanova.it`) in pagine, anteprime social,
   dati per Google, `sitemap.xml` e `robots.txt`. Solo se un giorno il sito passasse a un altro dominio:
   `deploy/crea-pacchetto-aruba.sh altrodominio.it` lo scrive nel pacchetto;
5. **avvisa** se manca il telefono in home o se nella privacy è rimasto qualcosa da completare.

Nello zip i file sono **direttamente nella radice** (senza una cartella che li contiene): estratto nella
cartella principale del sito, ogni file finisce al suo posto. Il file `.htaccess` inizia con un punto
ed è nascosto nel Finder: per vederlo premere **Cmd + Maiusc + .** (punto).

### 7.4 Cosa contiene il pacchetto (e cosa no)

Il pacchetto contiene **solo** questi file e cartelle, con struttura e nomi esatti
(sul server Linux le **maiuscole/minuscole contano**: `Foto.jpg` e `foto.jpg` sono file diversi):

```
.htaccess                 (configurazione del server, vedi capitolo 8)
index.html
menu.html
carta.html                (vecchio indirizzo: porta a /menu)
food.html
privacy.html
404.html
manifest.webmanifest
robots.txt
sitemap.xml
assets/                   (tutta la cartella, con tutte le sottocartelle)
data/                     (tutta la cartella)
```

Peso: circa **25 MB** compressi (58 file), quasi tutto video.

Tutto il resto della cartella del progetto **non va caricato** e non è nel pacchetto. In particolare:

| File / cartella | Perché |
|---|---|
| `.git/`, `.gitattributes`, `.gitignore` | File di Git (storia del progetto): non servono al sito e non devono essere pubblici |
| `.claude/` | Configurazione degli strumenti di sviluppo |
| `.DS_Store` (in qualsiasi cartella) | File di sistema del Mac |
| `README.md`, `DOCUMENTAZIONE.md`, `CHECKLIST-MESSA-ONLINE.md` | Documentazione interna |
| `deploy/` | Lo script che crea il pacchetto |
| `aqua-aruba.zip` | Il pacchetto stesso |
| `Aqua_checklist_messa_online.docx` | Documento di lavoro |
| `8449557-uhd_3840_2160_25fps.mp4` | Video originale in 4K (23 MB) da cui sono ricavati i video del sito: non è usato dalle pagine |
| Qualsiasi altra cartella non elencata sopra | Non fa parte del sito pubblico |

### 7.5 Caricamento con FileZilla

1. **Configurare la connessione** (File › Gestore siti › Nuovo sito):
   - Protocollo: **FTP**
   - Host: `ftp.aquacivitanova.it` (o `ftplnx.aquacivitanova.it`, vedi 7.1)
   - Crittografia: **"Richiedi FTP esplicito su TLS"** (FTPS, più sicuro); se non si connette, "Usa FTP semplice"
   - Tipo di accesso: Normale · Utente e Password dal pannello Aruba
2. **Mostrare i file nascosti**, altrimenti `.htaccess` non si vede: menu *Server › Forza visualizzazione file nascosti*.
3. **Entrare nella cartella del sito**: è la cartella principale dello spazio web del dominio
   (quella che contiene la pagina provvisoria di Aruba, di solito un `index.html` o `index.php`).
   A seconda della configurazione può comparire direttamente, oppure dentro una cartella con il nome
   del dominio o chiamata `web`/`htdocs`: in caso di dubbio verificarlo nel pannello Aruba.
   **Non caricare nulla nelle cartelle di sistema o di log.**
4. **Eliminare la pagina provvisoria di Aruba** (`index.html` / `index.php` di benvenuto), così non
   resta un file che prende il posto della home.
5. **Caricare il sito**, in uno dei due modi:
   - **zip sul server**: caricare `aqua-aruba.zip` nella cartella del sito ed estrarlo lì con il
     File Manager del pannello Aruba (se lo permette), poi eliminare lo zip dal server;
   - **file per file**: estrarre lo zip sul Mac e trascinare sul server tutti i file e le cartelle
     ottenuti, compreso `.htaccess`.
   FileZilla trasferisce i video in modalità binaria in automatico: lasciare l'impostazione predefinita
   (*Trasferimento › Tipo di trasferimento › Automatico*).
6. Al termine controllare nella coda di FileZilla che non ci siano **trasferimenti falliti**.

**Permessi:** quelli predefiniti di Aruba vanno bene (cartelle 755, file 644). Non servono permessi
speciali perché il sito non scrive niente sul server.

**In alternativa a FTP:** il **File Manager** del pannello Aruba permette di caricare file e cartelle
dal browser; comodo per piccoli aggiornamenti, più lento per il primo caricamento.

### Dopo ogni caricamento: svuotare la cache di Aruba

Aruba conserva una copia delle pagine (**HiSpeed Cache**) per servirle più in fretta: dopo un
caricamento la home può mostrare ancora la versione precedente (per esempio la pagina provvisoria
di Aruba). Nel pannello di controllo Aruba, nella gestione dell'Hosting Linux, aprire **HiSpeed Cache**
e usare **Svuota cache**; poi ricaricare la pagina nel browser.

### 7.6 HTTPS e indirizzo con/senza www

- Il certificato SSL è attivo e **Aruba porta da solo** ogni visita su `https://www.aquacivitanova.it`
  (anche da `http://` e senza `www`): nel `.htaccess` il blocco "HTTPS e www" resta disattivato.
- L'indirizzo principale è quello **con www**: usarlo ovunque, anche nel QR code.

### 7.7 QR code della carta

Per i QR usare **`https://www.aquacivitanova.it/menu`** (e `https://www.aquacivitanova.it/food` per il
menu food). Gli indirizzi provvisori di GitHub non funzionano più (GitHub Pages disattivato il 2/12):
eventuali QR stampati con quell'indirizzo vanno sostituiti.

---

## 8. Il file `.htaccess`

Il file `.htaccess` è già pronto nella cartella principale del progetto (accanto a `index.html`) ed è
incluso nel pacchetto per Aruba. Il server Apache di Aruba lo legge da solo. Il file:

- mostra la **pagina 404** del sito per gli indirizzi inesistenti;
- apre le pagine **senza `.html`** (`/menu` → `menu.html`) e porta i vecchi indirizzi ai nuovi con un
  reindirizzamento permanente (`/carta.html` e `/carta` → `/menu`, `/food.html` → `/food`,
  `/index.html` → `/`). Provato su Apache 2.4 (lo stesso server di Aruba);
- dichiara i **tipi di file** e la codifica **UTF-8** (lettere accentate e €);
- attiva la **compressione** e la **cache** del browser (pagine e file `data/*.properties` sempre
  aggiornati; stili, script, font, foto e video conservati 30 giorni, i font un anno);
- aggiunge alcune **protezioni di base** e impedisce l'elenco dei file nelle cartelle;
- contiene, **disattivato**, il reindirizzamento di tutto il sito a `https://www.`.

**Su Aruba il reindirizzamento HTTPS non va attivato**: il server di Aruba porta già da solo ogni
visita su `https://www.` (verificato l'1/12/2026), e attivarlo anche qui crea "troppi reindirizzamenti".
Le istruzioni che seguono valgono solo per un altro hosting che non lo faccia da sé.

**Attivare il reindirizzamento HTTPS** (solo dopo che il certificato SSL funziona, vedi 7.6):
aprire `.htaccess` con un editor di testo, togliere il `#` all'inizio delle 6 righe del blocco
"HTTPS e www" e ricaricare il file.
Il pacchetto creato con il dominio (punto 7.3) ha già il dominio scritto: resta solo da togliere i `#`.

Se dopo l'attivazione il browser mostra "troppi reindirizzamenti", su quel server la connessione
sicura arriva tramite un proxy: sostituire la riga `RewriteCond %{HTTPS} off [OR]` con
`RewriteCond %{HTTP:X-Forwarded-Proto} !https [OR]`. Per tornare indietro basta rimettere i `#`.

Se il server rispondesse con "500 Internal Server Error" dopo il caricamento del `.htaccess`,
rinominarlo temporaneamente (es. `htaccess.txt`) per rimettere online il sito e verificare con
l'assistenza Aruba quale istruzione non è ammessa.

---

## 9. Controlli dopo la pubblicazione

Da computer e da telefono (in una finestra anonima, per non vedere versioni in memoria):

- [ ] `https://www.aquacivitanova.it/` si apre con il lucchetto, senza avvisi
- [ ] La home mostra l'intro, poi il **video** della copertina (anche su iPhone)
- [ ] Il **menu mobile** si apre e tutte le voci portano alla sezione giusta
- [ ] **Orari**, conto alla rovescia / stato aperto-chiuso e **contatti** corretti
- [ ] `…/menu`: la carta si carica con tutte le categorie, icone dei bicchieri e prezzi con €
- [ ] `…/food`: menu food con lo sfondo e i prezzi
- [ ] `…/carta.html#vini` e `…/menu.html` portano a `…/menu#vini` e `…/menu`
- [ ] Le lettere accentate (Curaçao, è, à…) si vedono correttamente
- [ ] `…/privacy`: nessun campo "da completare" rimasto, hosting indicato come Aruba
- [ ] `…/pagina-che-non-esiste`: compare la **pagina 404** con grafica e link funzionanti
- [ ] `http://aquacivitanova.it` porta a `https://www.aquacivitanova.it`
- [ ] `…/robots.txt` e `…/sitemap.xml` si aprono e contengono il nuovo dominio
- [ ] Il **QR code** della carta apre la pagina giusta
- [ ] Condividendo il link su WhatsApp compare l'anteprima con foto e titolo

**Google:** registrare il dominio in **Google Search Console** e inviare la sitemap
`https://www.aquacivitanova.it/sitemap.xml`. Utile anche aggiornare la scheda **Google Business Profile**
del locale con il nuovo indirizzo del sito.

---

## 10. Aggiornamenti successivi

1. Modificare i file sul branch `devops`, provarli sul computer (6.2), poi merge in `main`.
2. Ricreare il pacchetto con `deploy/crea-pacchetto-aruba.sh`.
3. Caricare lo zip su Aruba ed estrarlo nella cartella del sito sovrascrivendo i file (7.5), oppure
   caricare dallo zip estratto solo i file cambiati (FileZilla chiede conferma: scegliere "Sovrascrivi").
   Le pagine HTML vanno prese sempre dal pacchetto, perché solo lì hanno la carta aggiornata.
4. Svuotare la **HiSpeed Cache** dal pannello Aruba.

| Modifica | Cosa caricare |
|---|---|
| Carta, prezzi, menu food | `data/menu.properties` o `data/food.properties` **e** le pagine dal pacchetto: `menu.html` o `food.html` (con la carta scritta per Google); se cambiano le categorie anche `index.html` e l'altra pagina del menu (elenco "La carta") |
| Foto nuova | Il file in `assets/img/` + `data/foto.properties` |
| Testi della home / orari / contatti | `index.html` (e `assets/js/main.js` se cambiano gli orari) |
| Stile o funzioni | I file in `assets/css/` o `assets/js/` **e** le pagine HTML in cui è stato aumentato il `?v=…` |

I file `.properties` e le pagine HTML non vengono conservati in memoria dal browser (vedi `.htaccess`),
quindi le modifiche ai contenuti si vedono subito.

---

## 11. Problemi frequenti

| Problema | Causa probabile | Soluzione |
|---|---|---|
| Si vede ancora la pagina di benvenuto di Aruba | È rimasto il file provvisorio, o i file sono nella cartella sbagliata | Eliminare l'`index.html`/`index.php` di Aruba; verificare che `index.html` del sito sia nella cartella principale del dominio |
| "Non riusciamo a caricare la carta in questo momento" | Manca `data/menu.properties` (o `food.properties`), oppure nome/maiuscole diversi | Ricaricare la cartella `data/` con i nomi esatti |
| Foto o video mancanti | File non caricato, trasferimento interrotto, o maiuscole diverse dal percorso in `foto.properties` | Controllare la coda di FileZilla e i nomi dei file |
| Lettere accentate sbagliate nella carta | File `.properties` salvato non in UTF-8 | Risalvarlo in UTF-8 e ricaricarlo |
| Dopo una modifica allo stile si vede la versione vecchia | Numero `?v=` non aumentato | Aumentarlo in tutte le pagine e ricaricarle |
| La pagina 404 è senza grafica | `.htaccess` mancante o senza la riga `ErrorDocument` | Caricare il `.htaccess` del capitolo 8 |
| "Troppi reindirizzamenti" | Variante del reindirizzamento HTTPS | Vedi le note al capitolo 8 |
| Errore 500 su tutto il sito | Un'istruzione del `.htaccess` non è accettata | Rinominare il `.htaccess` e verificare con l'assistenza Aruba |
| Sul repository GitHub il controllo "Controllo carta nelle pagine" è rosso | Un file `.properties` è stato cambiato senza rigenerare le pagine (es. su un computer senza l'hook attivo) | `node deploy/genera-html.js`, poi commit e push. Lo zip per Aruba rigenera comunque le pagine |
| Il video non parte su iPhone | File `.hevc.mp4` o `.mp4` mancante o caricato male | Ricaricare la cartella `assets/video/` |
