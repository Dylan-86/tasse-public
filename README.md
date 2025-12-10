# 🇮🇹 Gestione Partita IVA Forfettaria (2025)

Questa è una **Web App semplice e standalone** per la gestione della contabilità di una Partita IVA in regime Forfettario. 
L'applicazione gira interamente nel browser (lato client) senza bisogno di server o installazioni complesse.
Tutti i dati vengono salvati localmente nel tuo browser.

## 🚀 Caratteristiche Principali

### 📊 Dashboard e Riepilogo Fiscale
- **Calcolo in tempo reale** delle tasse basato sul fatturato inserito.
- **Supporto Regime Forfettario** (configurato per il 2025):
  - Coefficiente di redditività: **78%** (configurabile).
  - Imposta sostitutiva: **5%** (configurabile).
  - Aliquota INPS Gestione Separata: **26.07%**.
- **Vista Netto Reale**: Calcola quanto ti rimane in tasca dopo aver pagato tutte le tasse stimate.
- **Accantonamenti**: Possibilità di includere o escludere il calcolo degli acconti per l'anno successivo nell'accantonamento necessario.

### 🧾 Gestione Fatture
- Inserimento, modifica ed eliminazione delle fatture.
- Calcolo automatico dell'imposta di bollo (2€) per fatture superiori a 77,47€.
- Ordinamento automatico per data.

### 🗓️ Scadenze e Acconti
- **Simulazione Scadenze Fiscali**:
  - **30 Giugno**: Saldo anno precedente + 1° Acconto anno corrente.
  - **30 Novembre**: 2° Acconto anno corrente.
- Monitoraggio dello stato dei pagamenti (Saldato / Da pagare).

### 🏷️ Gestione Bolli
- Tracciamento trimestrale dell'imposta di bollo sulle fatture.
- Supporto per la regola del **rinvio sotto i 250€** (cumulo al trimestre successivo).

### 💰 Pagamenti F24
- Registrazione dei pagamenti F24 effettuati.
- Deduzione automatica degli importi pagati dal debito calcolato.
- Supporto per varie tipologie di pagamento (INPS Saldo/Acconti, Imposta Saldo/Acconti, Bolli).

### 💾 Backup e Ripristino
- **Esporta Dati**: Scarica un file JSON con tutte le tue fatture e pagamenti salvati.
- **Importa Dati**: Ripristina un backup precedente caricando il file JSON.

---

## 🛠️ Installazione e Utilizzo

Non è richiesta alcuna installazione (Node.js, NPM, ecc. non sono necessari per l'utilizzo base).

1. **Scarica** tutti i file del progetto in una cartella.
2. **Apri** il file `tasse.html` con un qualsiasi browser moderno (Chrome, Firefox, Safari, Edge).
3. Inizia ad usare l'app!

> **Nota**: I dati sono persistenti grazie al `localStorage` del browser. Se cancelli la cache del browser, perderai i dati. **Fai backup regolari** usando il pulsante di download integrato.

---

## ⚙️ Configurazione Tecnica

Il file `tasse.js` contiene un oggetto `CONFIG` all'inizio del file che puoi modificare per adattare i parametri fiscali alla tua situazione specifica (es. diversi coefficienti di redditività o anni).

```javascript
const CONFIG = {
    COEFF_REDDITIVITA: 0.78, // Es. 78% per codici ATECO professionali
    ALIQUOTA_IMPOSTA: 0.05,  // 5% per start-up (o 15% standard)
    ALIQUOTA_INPS: 0.2607,   // 26.07% Gestione Separata (2024/2025)
    SOGLIA_BOLLO: 77.47,
    IMPORTO_BOLLO: 2.00,
    ANNO_APERTURA: 2025
};
```

---

## 💻 Tecnologie Utilizzate

Questo progetto è realizzato con un approccio "No-Build":
- **HTML5 & CSS3**
- **React 18** (caricato via CDN)
- **Tailwind CSS** (per lo styling, caricato via CDN)
- **Babel** (per interpretare JSX nel browser, via CDN)

Questa struttura lo rende estremamente facile da modificare e testare al volo senza bisogno di toolchain complesse.

---

## ⚠️ Disclaimer
*Questo software è fornito "così com'è" a scopo di utilità personale e non sostituisce la consulenza di un commercialista. Le leggi fiscali cambiano frequentemente; verifica sempre la correttezza delle aliquote e delle scadenze.*
