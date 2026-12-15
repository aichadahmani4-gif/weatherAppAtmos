# Atmos — Weather Dashboard

Dashboard meteo responsive realizzata in HTML, CSS e JavaScript vanilla. Atmos permette di cercare più città contemporaneamente, consultare le condizioni meteorologiche attuali e visualizzare previsioni giornaliere attraverso le API di Open-Meteo.

La versione 2 introduce un'interfaccia rinnovata, una ricerca geografica più affidabile e una gestione degli errori più robusta. I risultati della ricerca sono selezionabili, consentendo di distinguere località con lo stesso nome attraverso la regione e il Paese.

## Funzionalità

### Ricerca e gestione delle città
- Ricerca delle città tramite geocoding Open-Meteo.
- Suggerimenti selezionabili con indicazione di regione e Paese.
- Possibilità di scegliere la località corretta in caso di omonimie.
- Fino a 8 città contemporaneamente.
- Prevenzione dell'inserimento di città duplicate.
- Possibilità di rimuovere singole città dalla dashboard.

### Dati meteorologici
- Temperatura attuale.
- Temperatura percepita.
- Umidità relativa attuale.
- Umidità media giornaliera.
- Precipitazioni attuali.
- Probabilità massima giornaliera di precipitazioni.
- Temperature minime e massime.
- Descrizione delle condizioni meteorologiche giornaliere.

### Previsioni
- Previsioni da 1 a 5 giorni.
- Selezione indipendente del numero di giorni per ogni città.
- Aggiornamento dei dati meteorologici per ciascuna località.

### Interfaccia e affidabilità
- Layout responsive per desktop, tablet e smartphone.
- Messaggi di caricamento e di errore.
- Gestione delle richieste scadute tramite timeout.
- Gestione degli errori di rete, delle risposte HTTP e dei limiti API (429).
- Validazione dei dati ricevuti dal servizio.
- Gestione delle risposte incomplete o non valide.
- Escape dei dati testuali prima dell'inserimento nell'HTML, per ridurre il rischio di injection.

## Tecnologie utilizzate

- **HTML5** — struttura della dashboard.
- **CSS3** — grafica, layout e responsive design.
- **JavaScript vanilla** — logica applicativa e gestione delle richieste.
- **Fetch API** — comunicazione con i servizi meteorologici.
- **Open-Meteo** — geocoding e dati meteorologici.
- **Node.js** — esecuzione dei test automatici.

Non sono necessari framework JavaScript o API key per l'utilizzo non commerciale delle API gratuite.

## API

Il progetto utilizza Open-Meteo, un servizio meteorologico che fornisce dati in formato JSON.

### Geocoding API

Utilizzata per convertire il nome di una città in coordinate geografiche e informazioni sulla località.

https://geocoding-api.open-meteo.com/v1/search

### Forecast API

Utilizzata per recuperare le condizioni meteorologiche attuali e le previsioni.

https://api.open-meteo.com/v1/forecast

### Documentazione ufficiale

https://open-meteo.com/en/docs

## Avvio locale

Non aprire direttamente `index.html` con un doppio clic tramite `file://`.

È consigliato avviare un server HTTP locale per consentire il corretto funzionamento delle richieste alle API.

### Metodo 1 — Python

Apri il terminale nella cartella del progetto ed esegui:

```bash
python -m http.server 8000
```

Successivamente apri il browser all'indirizzo:

http://localhost:8000

### Metodo 2 — Visual Studio Code

1. Apri la cartella del progetto in Visual Studio Code.
2. Installa l'estensione Live Server, se non è già presente.
3. Apri `index.html`.
4. Seleziona **Open with Live Server**.
5. Attendi l'apertura della dashboard nel browser.

È necessaria una connessione Internet per recuperare i dati meteorologici.

## Test automatici

Il progetto include una suite di unit test eseguibile con Node.js 18 o superiore.

Per eseguire i test:

```bash
npm test
```

La suite verifica:

- Interpretazione dei codici meteorologici conosciuti.
- Gestione dei codici meteorologici sconosciuti.
- Rispetto del limite massimo di giorni selezionabili.
- Gestione delle date non valide.
- Validazione delle risposte ricevute dalle API.

I test sono unit test: verificano il comportamento delle funzioni senza effettuare necessariamente chiamate in tempo reale ai servizi Open-Meteo.

## Struttura del progetto

```text
weather-dashboard-v2/
│
├── index.html
├── styles.css
├── app.js
├── package.json
├── README.md
│
└── tests/
    └── app.test.js
```

### Descrizione dei file

| File | Funzione |
|---|---|
| `index.html` | Struttura principale della dashboard |
| `styles.css` | Stili grafici e layout responsive |
| `app.js` | Ricerca, richieste API e aggiornamento dei dati |
| `package.json` | Configurazione del progetto e dei test |
| `tests/app.test.js` | Test automatici delle funzioni |

## Limiti e condizioni d'utilizzo

- Atmos consente di visualizzare un massimo di 8 città contemporaneamente.
- Le previsioni sono limitate a 5 giorni per città per scelta progettuale. Open-Meteo supporta intervalli di previsione più lunghi, fino a 16 giorni per la relativa API.
- Le richieste dipendono dalla disponibilità dei servizi Open-Meteo e dalla connessione Internet.
- Il servizio gratuito è destinato a utilizzi non commerciali.
- I limiti indicati da Open-Meteo per l'API gratuita comprendono 10.000 richieste al giorno, 5.000 all'ora e 600 al minuto.
- Il superamento dei limiti o un utilizzo non conforme può comportare il blocco delle richieste.
- I risultati della ricerca geografica possono comprendere più località con lo stesso nome: è necessario verificare regione e Paese.
- I dati meteorologici sono forniti senza garanzia di accuratezza, completezza o disponibilità continua.

Per utilizzi commerciali è necessario verificare le condizioni di licenza e utilizzare un piano commerciale appropriato.

## Attribuzione e licenze

I dati meteorologici forniti da Open-Meteo sono distribuiti con licenza **Creative Commons Attribution 4.0 International (CC BY 4.0)**.

È necessario indicare chiaramente la fonte dei dati e inserire un collegamento a Open-Meteo nelle aree dell'applicazione in cui vengono visualizzate le informazioni meteorologiche.

Attribuzione consigliata:

```html
<a href="https://open-meteo.com/">
  Weather data by Open-Meteo.com
</a>
```

La licenza dei dati meteorologici è distinta dalla licenza del codice sorgente del servizio Open-Meteo.

Per maggiori informazioni:

- Open-Meteo: https://open-meteo.com/
- Documentazione: https://open-meteo.com/en/docs
- Condizioni d'utilizzo: https://open-meteo.com/en/terms
- Licenza CC BY 4.0: https://creativecommons.org/licenses/by/4.0/
- Piani commerciali: https://open-meteo.com/en/pricing

## Versione

**Atmos Weather Dashboard — Versione 2**

Applicazione realizzata con HTML, CSS e JavaScript vanilla, senza dipendenze da framework frontend.

La versione 2 si concentra sul miglioramento dell'esperienza di ricerca, sulla gestione di più località e sull'affidabilità delle richieste meteorologiche.