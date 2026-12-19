# Aqua — Cosa manca per andare online

Elenco di tutto ciò che serve per pubblicare il sito sul dominio definitivo (Aruba Hosting Linux):
dati da ricevere, decisioni da prendere, passaggi tecnici e altri aspetti.
**Si aggiorna man mano**: quando arriva un'informazione la voce passa in fondo, tra le cose fatte;
quando emerge qualcosa di nuovo si aggiunge qui.

Ultimo aggiornamento: **19/12/2026** · Apertura: **giovedì 3/12/2026, dalle 18:00 alle 02:00**
Riprende e aggiorna il documento `Aqua_checklist_messa_online.docx` del 13/11/2026.

**Legenda priorità**
- **BLOCCANTE**: senza, il sito non può andare online sul dominio definitivo
- **CONSIGLIATO**: il sito funziona anche senza, ma è meglio farlo
- **LO FACCIO IO**: lavoro tecnico che preparo io quando arrivano i dati o il via

Come si pubblica, passo per passo: [DOCUMENTAZIONE.md](DOCUMENTAZIONE.md), capitolo 7.

---

## 1. Dati e contenuti da ricevere

| # | Cosa manca | Dove va | Priorità |
|---|---|---|---|
| 1.3 | **Partita IVA e dati societari nel footer**: verificare con il commercialista se vanno indicati (art. 35 DPR 633/1972; per le società anche sede, REA e capitale sociale, art. 2250 c.c.) | Footer di tutte le pagine | BLOCCANTE |
| 1.4 | **Telefono per le prenotazioni** (e se risponde su WhatsApp, in che orari): non c'è ancora (30/11). Il blocco "Scriveteci" della home è tolto finché manca | Home › Dove siamo e dati strutturati per Google | DA RICEVERE |
| 1.5 | **Email di contatto**: non c'è ancora (30/11); se sul dominio (es. `info@…`), va creata su Aruba | Home › Dove siamo | DA RICEVERE |
| 1.8 | **Armand de Brignac: quale versione** (Brut Gold, Rosé…) per scrivere il nome completo; oggi "Armand de Brignac", 450 € | `data/menu.properties` | CONSIGLIATO |
| 1.9c | **Carta dei vini aggiornata**: il file "Carta Vini aqua bruno.docx" ricevuto il 27/11 è identico a quello del 25/11. Se esiste una versione nuova, farsela mandare; eventuali birre | `data/menu.properties`, Vini | DA CONFERMARE |
| 1.10 | **Didascalia della foto in Filosofia**: "Old Fashioned affumicato al legno di ciliegio" (gli altri testi della home sono confermati) | `index.html` | CONSIGLIATO |
| 1.17 | **Altre foto reali** (consigliato): sono ancora di archivio la foto di Filosofia (con la didascalia "Old Fashioned affumicato…", punto 1.10), le tre del Rito (ghiaccio, misura, servizio), lo sfondo del menu food e la copertina con il video. Servono JPG orizzontali o verticali come quelle attuali, senza scritte; per persone riconoscibili serve il consenso scritto. **Dopo le feste**: sostituire le foto con gli addobbi natalizi (bancone, fascia della citazione, sfondo della carta) | `data/foto.properties`, `assets/img/` | CONSIGLIATO |
| 1.18 | **Allergeni**: il menu food ora invita a chiedere al personale. La lista degli allergeni di ogni piatto (e dei drink) va tenuta disponibile al bancone (Reg. UE 1169/2011). Valutare la stessa frase anche nella carta dei drink | Locale; `data/menu.properties` | CONSIGLIATO |

---

## 2. Passaggi tecnici per la pubblicazione su Aruba

| # | Cosa fare | Chi | Priorità |
|---|---|---|---|
| 2.2 | Recuperare le **credenziali FTP** dal pannello Aruba (host, utente, password) | Titolare / Francesco | BLOCCANTE |
| 2.4 | Creare la **casella email** sul dominio, se si usa quella come contatto (punto 1.5) | Pannello Aruba | CONSIGLIATO |
| 2.6 | Completare i **dati strutturati per Google**: telefono, email, Instagram (`sameAs`) e la posizione sulla mappa (`geo`, da prendere dal segnaposto della scheda Google Maps). Il menu food è già aggiunto | LO FACCIO IO, con i dati dei punti 1.4 e 1.5 | CONSIGLIATO |
| 2.7 | **Rigenerare il pacchetto** quando cambiano i contenuti (privacy, telefono, carta…): `deploy/crea-pacchetto-aruba.sh aquacivitanova.it`. Prima versione creata l'1/12 | LO FACCIO IO | BLOCCANTE |
| 2.8 | **Caricare** lo zip via FTP nella cartella del sito ed estrarlo lì (i file sono nella radice dello zip; se il pannello Aruba non estrae gli zip, estrarlo sul Mac e caricare i file), poi eliminare la pagina provvisoria di Aruba. Lo fa il titolare/Francesco a mano | DOCUMENTAZIONE.md, 7.5 | BLOCCANTE |
| 2.9 | ~~Reindirizzamento a `https://www` nel `.htaccess`~~: **non serve**, Aruba lo fa già da sé (verificato l'1/12). Non togliere i `#` da quel blocco: creerebbe "troppi reindirizzamenti" | DOCUMENTAZIONE.md, capitolo 8 | CONSIGLIATO |
| 2.10 | **Controlli dopo la pubblicazione** (pagine, video, carta, 404, telefono, accenti, anteprime) | DOCUMENTAZIONE.md, capitolo 9 | BLOCCANTE |
| 2.11 | **Prova finale su un iPhone vero**: video in alto (anche con risparmio energetico), QR code stampato, tasti telefono ed email, scorrimento tra le categorie della carta | Francesco / titolare | CONSIGLIATO |
| 2.12 | **Google Search Console**: registrare il dominio e inviare la sitemap | Titolare / Francesco | CONSIGLIATO |
| 2.13 | Aggiornare le date `lastmod` della **sitemap** al momento della pubblicazione (ultimo aggiornamento: 1/12) | LO FACCIO IO | CONSIGLIATO |
| 2.14 | **Node.js sul computer che pubblica**: serve a scrivere carta e menu food nelle pagine (motori di ricerca). Su un computer nuovo, una volta: installare Node.js e, dalla cartella del progetto, `git config core.hooksPath .githooks` (DOCUMENTAZIONE.md, 4.3) | Francesco | CONSIGLIATO |

---

## 3. QR code, Google e altri aspetti

| # | Cosa fare | Priorità |
|---|---|---|
| 3.1 | **QR code della carta**: stamparli puntando a `https://www.aquacivitanova.it/menu` (e `…/food` per il menu food). Eventuali QR provvisori con l'indirizzo GitHub non funzionano più e vanno sostituiti | BLOCCANTE |
| 3.3 | **Scheda Google del locale** (Google Business Profile, su business.google.com): nome, indirizzo, telefono e orari identici al sito, con il link al nuovo dominio | CONSIGLIATO |
| 3.4 | Aggiornare il **link al sito** sui profili social | CONSIGLIATO |

---

## 4. Miglioramenti facoltativi

| # | Cosa | Note |
|---|---|---|
| 4.1 | Ricomprimere il video della copertina per computer (H.264, 8,9 MB) a circa 5 MB senza perdita visibile | Serve installare un programma di conversione video (ffmpeg) |
| 4.2 | Togliere dal progetto il video precedente "calice" (circa 26 MB, oggi non usato) | È già escluso dal pacchetto Aruba. Tenerlo solo se si pensa di tornare a quel video |

---

## 5. Già fatto

- Carta reale del locale (Signature, Pre dinner, After dinner, Gin tonic, Alcol free, Vini, Champagne, Amari e distillati, Caffetteria, Pasticceria) con bicchieri; ricette di Passion Aqua, Malessere, Ladies & Gentlemen, Scriptorium Sunset, Nautilus
- Prezzi dei cocktail ricontrollati sul listino del 25/11: tutti a 8 € tranne Boulevardier, Margarita, Martini Cocktail e Dirty Martini a 10 €, Sour a 9 €; gin tonic 8 / 10 / 12 € (base / premium / premium +). Vodka Tini a 8 € (confermato il 30/11)
- Risposte del 30/11 (carta): signature tutte a 9 €, tolti Rolex BR1 e Old Man, ricetta di Sofia (vodka, lampone rosa, limone); prezzi degli ultimi 4 champagne (Dom Pérignon Rosé 600, Armand de Brignac 450, Laurent-Perrier Blanc de Blancs 180, Moët Ice Impérial 130); whiskey tutti a 8 € con Jack Daniel's e Jack Daniel's Honey; vini in bottiglia e al calice (6 € per tutti) su due colonne con icone di bottiglia e calice; Campari Soda 3,50 €, Vodka Tini 8 € confermato; gin tonic nel tumbler alto (il bicchiere "Highball" ora si chiama "Tumbler alto"); tolta la frase sul supplemento di 1 € per il servizio al tavolo
- Risposte del 30/11 (menu food): tolto il prosciutto a coltello, "Vellutata di verdure", nota sugli allergeni ("chiedete al personale")
- Risposte del 30/11 (home): testi confermati; tolto "e ghiaccio limpido tagliato a mano, ogni giorno"; tolti i numeri 24 / 5 / 0 con le loro linee; citazione firmata "Il nostro capo barman" confermata; Instagram `@aqua_cvt` (anche nei dati per Google); telefono ed email tolti finché non ci sono
- Apertura (non più "inaugurazione"): giovedì 3/12/2026 alle 18:00, chiusura alle 02:00; conto alla rovescia, avvisi e stato "Aperto ora · fino alle 02:00" calcolati con l'orario speciale (provato con date simulate), orario speciale anche nei dati per Google
- Pacchetto per Aruba: i file sono nella radice dello zip, pronto da estrarre nella cartella del sito
- 1/12: Sofia nella coppa; il Salato (tramezzino e croissant salato, 3,50 €) passa dalla carta al menu food
- Foto vere del locale (1/12): il bancone, la bottigliera, gli champagne (nuova didascalia "III. Gli champagne"), Dove siamo, la fascia della citazione, lo sfondo della carta e la sua anteprima social. Ridimensionate e compresse (in tutto 760 KB contro 1,4 MB delle foto d'archivio sostituite), senza dati nascosti; le 5 foto d'archivio non più usate tolte dal progetto. Non usata la foto dell'insegna al neon (è nel corridoio dei bagni)
- Privacy (1/12): titolare **AQUA S.R.L.**, sede legale Corso Umberto I, 62012 Civitanova Marche (MC), email per la privacy aquasrl2026@libero.it, posta elettronica Italiaonline S.p.A. (Libero Mail); nel pacchetto per Aruba l'hosting è Aruba S.p.A. Nessun campo "da completare" rimasto. Ragione sociale anche nei dati per Google (`legalName`)
- Menu food: "Salato" con lo stesso stile dei titoli della carta (riga `categoria.food.gruppi = titoli`)
- 4/12: menu food senza i formaggi vari (8 piatti); molto meno spazio tra "01 Filosofia" e "02 Il rito" (dopo la rimozione dei numeri 24/5/0): su computer "02 Il rito" sale accanto alla foto di Filosofia, nello spazio vuoto sotto il testo (circa 265 px più in alto di prima), su telefono e tablet resta a 12 px dalla didascalia; foto di Filosofia allineata al titolo
- 8/12: aggiunto il Basil Smash in After dinner (basilico, gin, limone e zucchero; tumbler basso, 8 €)
- 9/12: Signature tutte a 12 € e nuova La Cura (coppa); nuova ricetta di Sofia; After dinner a 9 € (Paloma, Daiquiri, Moscow Mule, Vodka Tini, Espresso Martini, Long Island, Mojito, Caipiroska, Basil Smash); nuovi prezzi Alcol free (acqua 1,50, succhi 3,50, Coca-Cola e Zero 5, ginger beer, tonica e soda al pompelmo 3,50, Crodino 4); Franciacorta Brut e Rosé al calice a 8 €, Crémant solo in bottiglia
- 19/12: aggiunti Pornstar Martini (After dinner, coppa, 12 €) e Chablis AOC (Bianchi, calice 10 €, bottiglia 45 €); menu food: tutti i piatti da 3 a 5 €, nuovi spezzatino (6 €), bocconcini di pollo in salsa agropiccante (5 €), crudo e formaggi (piatto unico, 8 €)
- GitHub Pages disattivato (2/12): il sito è solo su Aruba. Nel progetto ci sono già il dominio www.aquacivitanova.it (pagine, sitemap, robots, dati per Google) e la privacy con hosting Aruba; lo script crea lo zip senza bisogno di indicare il dominio. Si prova sul computer (`python3 deploy/server-locale.py`) e per ogni modifica si ricrea lo zip da caricare
- Modifiche del 2/12: menu food senza tartare e senza la parte salata; "Spritz Aperol o Campari" (tolto Select); Coca-Cola e Coca-Cola Zero a 4 €; Amari a 5 €; nei vini prima la colonna Calice, poi Bottiglia (colonne un po' più larghe sul telefono, nomi lunghi come Gewürztraminer vanno a capo senza spostare i prezzi)
- Sito caricato su Aruba (1/12): tutti i file estratti e controllati uno per uno sul server; `/menu`, `/food`, `/privacy`, foto, video e pagina 404 rispondono. Certificato SSL già attivo; Aruba porta da solo ogni visita su `https://www.`. La home mostrava ancora la pagina provvisoria di Aruba per la cache del server (HiSpeed Cache): va svuotata dal pannello dopo ogni caricamento. I reindirizzamenti dai vecchi indirizzi vanno direttamente su https (senza passare da http)
- Dominio: **www.aquacivitanova.it**, acquistato su Aruba con l'Hosting Linux (1/12). Primo pacchetto `aqua-aruba.zip` creato con il dominio e provato su Apache
- Indirizzi senza `.html` (1/12): carta su `/menu` (file `menu.html`), menu food su `/food`, privacy su `/privacy`; vecchi indirizzi reindirizzati (`/carta.html#vini` → `/menu#vini`); regole nel `.htaccess` provate su Apache; funziona anche su GitHub Pages; server di prova `deploy/server-locale.py`
- Carta e menu food scritti nelle pagine (30/11): tutti i prodotti, descrizioni e prezzi leggibili da Google e senza JavaScript, generati dai file `.properties` (`deploy/genera-html.js`) a ogni commit e nel pacchetto Aruba; carta come dati strutturati `schema.org/Menu`; controllo automatico su GitHub. Verificato: con JavaScript la grafica è identica al pixel e la pagina non viene ridisegnata
- Menu food: "Polpetta" diventa "Polpettine al sugo"
- SEO (30/11): titoli con "Civitanova Marche"; descrizioni di carta e menu food aggiornate (sotto i 155 caratteri); `canonical` anche sulla privacy; date della sitemap; dati strutturati con menu food, logo, fascia di prezzo (€€) e valuta; il pacchetto per Aruba mette il dominio anche nella privacy
- Menu food (30/11): aggiunti Vitello tonnato, Parmigiana e Vellutata di stagione; tolto il Roast beef; "Fagioli e salsiccia" diventa "Fagioli, salsiccia e guanciale" (tutti a 3 €)
- Signature: tolta la frase "chiedeteci come sono fatte" (ora c'è "Le creazioni della casa, nate al bancone di Aqua.")
- Modifiche del 27/11: Vini prima dello Champagne; succhi pesca, pera, ACE e mirtillo; I Sour senza albume; Coca-Cola e Coca-Cola Zero separate; nuovo Cocktail San Pellegrino a 4 € (Alcol free); tolto il gin Bickens, al suo posto "Gin tonic base" a 8 €
- Caffetteria, pasticceria e salato ricontrollati sul listino del 25/11; aggiunti Ginseng piccolo (1,50 €) e grande (1,80 €)
- "Beverage" diventa "Alcol free" e va subito dopo Gin tonic (richiesta del locale, 25/11); il Campari Soda, che contiene alcol, passa in Pre dinner
- Nuova sezione "Amari e distillati" dopo lo Champagne: Amari 4 €, Grappa bianca 5 €, Grappa barricata 6 € (listino del 25/11); lista dei 7 whiskey (27/11), prezzi da ricevere
- Carta dei vini (25/11): sezione "Vini" con Bollicine, Bianchi, Rosati e Rossi, prezzi alla bottiglia (confermato); nomi confermati (Arsicci Verdicchio dei Castelli di Jesi Superiore, Château La Forchetière); gli champagne della carta dei vini sono nella sezione Champagne con i loro prezzi
- Menu di navigazione: "La carta" mostra le sue sezioni (sul telefono si aprono toccandola, sul computer passandoci sopra); il pulsante "Il sito" di carta e menu food apre il menu del sito sopra la pagina, senza lasciarla
- Menu food (9 piatti a 3 € a porzione) con pagina e voce di menu dedicate
- Pagina 404, icone per la schermata Home del telefono, dati strutturati per Google, robots.txt e sitemap, anteprime social di home, carta e menu food
- Privacy senza cookie e senza servizi esterni (nessun banner necessario)
- Copertina della home scritta nella pagina (caricamento più rapido), video in HEVC e H.264
- `.htaccess` per Aruba, script e pacchetto `aqua-aruba.zip`, documentazione completa ([DOCUMENTAZIONE.md](DOCUMENTAZIONE.md))
