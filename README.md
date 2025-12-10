# 🇮🇹 Calcolo Tasse Partita IVA Forfettaria 2025: Gestionale Gratuito e Open Source

**Gestisci la tua Partita IVA in regime Forfettario in modo semplice, gratuito e sicuro.**
Questa Web App standalone ti permette di simulare il calcolo delle tasse, monitorare le scadenze fiscali (Saldo e Acconti), gestire le fatture e i bolli, tutto direttamente dal tuo browser. Ideale per Freelance, Professionisti e Ditte Individuali.

🔗 **[PROVA LA DEMO GRATUITA ONLINE](https://tasse-public.vercel.app/tasse.html)**
*(Nessuna registrazione richiesta, funziona subito)*

---

## 🚀 Perché usare questo tool?

Stanco di file Excel complicati o software costosi? Questa soluzione è:
- **Gratuita e Open Source**: Nessun abbonamento mensile.
- **Privacy Totale**: I dati rimangono nel tuo browser (`localStorage`), nulla viene inviato a server esterni.
- **Sempre Aggiornata**: Configurata con le aliquote e scadenze per l'anno **2025**.

## ✨ Funzionalità Principali

### 📊 Calcolatore Tasse e Netto Reale
Simula in tempo reale quanto dovrai pagare di tasse in base al tuo fatturato.
- **Netto Reale**: Scopri esattamente quanto ti rimane in tasca.
- **Configurazione Fiscale Completa**:
  - Coefficiente di redditività (es. **78%**).
  - Imposta sostitutiva (es. **5%** o 15%).
  - Aliquota **INPS Gestione Separata 2025** (26.07%).
- **Previsione Accantonamenti**: Calcola quanto mettere da parte per il *Saldo 2025* e gli *Acconti 2026*.

### 🧾 Gestionale Fatture Semplice
- Inserisci, modifica e organizza le tue fatture.
- Calcolo automatico **Imposta di Bollo (2€)** per importi > 77,47€.
- Semplifica la tua contabilità senza fogli di calcolo disordinati.

### 🗓️ Scadenziario Fiscale Intelligente
Non perdere mai una scadenza. Il sistema simula le date di pagamento:
- **30 Giugno**: Saldo anno precedente + 1° Acconto.
- **30 Novembre**: 2° Acconto.
- Monitora cosa hai già pagato e cosa resta da versare.

### 🏷️ Gestione Bolli Trimestrali
Tieni traccia dei bolli sulle fatture elettroniche o cartacee.
- Supporta la regola del **rinvio sotto i 250€**: cumula l'importo al trimestre successivo automaticamente.

### 💾 Backup e Sicurezza Dati
- **Export JSON**: Scarica un backup completo dei tuoi dati.
- **Import/Restore**: Ripristina i dati su qualsiasi dispositivo in un secondo.

---

## 🛠️ Come si usa (Nessuna Installazione)

Questa è una **Web App Standalone**: non serve installare nulla.

1. **Usa la versione online**: [Clicca qui](https://tasse-public.vercel.app/tasse.html).
2. **Oppure scarica il codice**:
   - Scarica i file di questo repository.
   - Apri `tasse.html` con Chrome, Firefox, Safari o Edge.
   - Fatto!

> **Nota Importante**: Cancellando la cache del browser i dati verranno persi. Ricordati di usare la funzione **"Scarica Backup"** regolarmente per salvare una copia dei tuoi dati.

---

## ⚙️ Personalizzazione Aliquote

Sei un Commerciante o Artigiano? Hai un coefficiente diverso?
Puoi modificare facilmente il file `tasse.js` per adattarlo alla tua Cassa Previdenziale o Codice ATECO:

```javascript
const CONFIG = {
    COEFF_REDDITIVITA: 0.78, // Modifica in base al tuo Codice ATECO
    ALIQUOTA_IMPOSTA: 0.05,  // 5% (Start-up) o 15%
    ALIQUOTA_INPS: 0.2607,   // Gestione Separata o tua Cassa
    // ...
};
```

---

## 💻 Stack Tecnologico

Sviluppato con tecnologie moderne "No-Build" per la massima portabilità:
- **React 18** & **Tailwind CSS** (via CDN).
- **HTML5** & **Vanilla JS**.
- Nessun server, nessun database complesso.

---

## ⚠️ Disclaimer
*Software fornito "così com'è" per scopi di calcolo previsionale e utilità personale. Non sostituisce la consulenza di un commercialista professionista. Verifica sempre le scadenze e gli importi ufficiali.*
