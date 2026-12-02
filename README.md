# Aqua – Sito

## Branch
- **main** – versione finale / per accettazione del cliente
- **devops** – branch di sviluppo

Si sviluppa su `devops`; quando una versione è pronta per il cliente si fa merge di `devops` in `main`.

## Indirizzi
- Sito pubblico: https://www.aquacivitanova.it/ (Aruba Hosting Linux)
- Carta per il QR code: https://www.aquacivitanova.it/menu · menu food: https://www.aquacivitanova.it/food
- Si prova sul computer con `python3 deploy/server-locale.py` (http://localhost:8080/)
- Si pubblica creando lo zip con `deploy/crea-pacchetto-aruba.sh` e caricandolo su Aruba (DOCUMENTAZIONE.md, capitolo 7)
- Il menu si modifica in `data/menu.properties`
- Le foto e il video del sito si scelgono in `data/foto.properties` (ogni voce ha un commento con la sua posizione nella pagina)
