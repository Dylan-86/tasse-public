const { useState, useEffect, useMemo } = React;

// --- CONFIGURAZIONE FISCALE ---
const CONFIG = {
    COEFF_REDDITIVITA: 0.78,
    ALIQUOTA_IMPOSTA: 0.05,
    ALIQUOTA_INPS: 0.2607,
    SOGLIA_BOLLO: 77.47,
    IMPORTO_BOLLO: 2.00,
    ANNO_APERTURA: 2025
};

// --- ICONE (FIXATE) ---
const Icon = ({ name, size = 20, className = "" }) => {
    const icons = {
        trash: <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" />,

        // FIX: Racchiuso in Fragment <>...</>
        edit: (
            <>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </>
        ),

        plus: <path d="M12 5v14M5 12h14" />,

        // FIX: Racchiuso in Fragment
        x: (
            <>
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </>
        ),

        chevronDown: <polyline points="6 9 12 15 18 9"></polyline>,
        chevronUp: <polyline points="18 15 12 9 6 15"></polyline>,

        calendar: (
            <>
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
            </>
        ),

        trendingUp: (
            <>
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                <polyline points="17 6 23 6 23 12"></polyline>
            </>
        ),

        piggy: <path d="M19 5c-1.5 0-2.8.6-3.8 1.5l-2.5 2.5c-.3.3-.7.3-1 0l-2.5-2.5C8.2 5.6 6.9 5 5.5 5c-1.9 0-3.5 1.6-3.5 3.5 0 1.9 1.6 3.5 3.5 3.5 1.4 0 2.7-.6 3.5-1.5l2.5-2.5c.3-.3.7-.3 1 0l2.5 2.5c.8.9 2.1 1.5 3.5 1.5 1.9 0 3.5-1.6 3.5-3.5 0-1.9-1.6-3.5-3.5-3.5z" />,

        alert: (
            <>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </>
        ),

        check: <polyline points="20 6 9 17 4 12"></polyline>,
        download: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />,
        upload: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />,

        // FIX: Racchiuso in Fragment
        stamp: (
            <>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
            </>
        )
    };

    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            {icons[name] || <circle cx="12" cy="12" r="10" />}
        </svg>
    );
};

const StatCard = ({ title, value, subtext, colorClass, icon }) => (
    <div className="card p-6 flex items-start space-x-4">
        <div className={`p-3 rounded-full ${colorClass} text-white`}>
            <Icon name={icon} />
        </div>
        <div>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
            {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
        </div>
    </div>
);

// --- APP ---

const App = () => {
    const [invoices, setInvoices] = useState(() => {
        const saved = localStorage.getItem('piva_invoices');
        return saved ? JSON.parse(saved) : [];
    });

    const [f24Payments, setF24Payments] = useState(() => {
        const saved = localStorage.getItem('piva_f24_payments');
        return saved ? JSON.parse(saved) : [];
    });

    const [formData, setFormData] = useState({
        number: '',
        date: new Date().toISOString().split('T')[0],
        amount: ''
    });

    const [formDataF24, setFormDataF24] = useState({
        date: new Date().toISOString().split('T')[0],
        amount: '',
        type: '' // 'bolli-q1', 'inps-saldo', 'imposta-acconto1', etc.
    });

    const [editingId, setEditingId] = useState(null);
    const [editingF24Id, setEditingF24Id] = useState(null);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [expandedDeadline, setExpandedDeadline] = useState(null);
    const [considerAccantonamenti, setConsiderAccantonamenti] = useState(false); // New state for toggle

    // Define F24 payment types
    const f24PaymentTypes = [
        { id: 'bolli', label: 'Bolli' },
        { id: 'inps-saldo', label: 'INPS (Saldo)' },
        { id: 'imposta-saldo', label: 'Imposta (Saldo)' },
        { id: 'imposta-acconto1', label: 'Imposta (Acconto 1)' },
        { id: 'inps-acconto1', label: 'INPS (Acconto 1)' },
        { id: 'imposta-acconto2', label: 'Imposta (Acconto 2)' },
        { id: 'inps-acconto2', label: 'INPS (Acconto 2)' },
        // Add more types as needed
    ];

    useEffect(() => {
        localStorage.setItem('piva_invoices', JSON.stringify(invoices));
    }, [invoices]);

    useEffect(() => {
        localStorage.setItem('piva_f24_payments', JSON.stringify(f24Payments));
    }, [f24Payments]);

    const downloadBackup = () => {
        const backupData = {
            invoices: invoices,
            f24Payments: f24Payments
        };
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "backup_piva_" + new Date().toISOString().slice(0, 10) + ".json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    const importBackup = (event) => {
        const fileObj = event.target.files && event.target.files[0];
        if (!fileObj) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedData = JSON.parse(e.target.result);
                if (importedData && Array.isArray(importedData.invoices) && Array.isArray(importedData.f24Payments)) {
                    if (confirm('Attenzione: caricando il backup, tutte le fatture e i pagamenti F24 attualmente visibili verranno sostituiti. Vuoi procedere?')) {
                        setInvoices(importedData.invoices);
                        setF24Payments(importedData.f24Payments);
                        alert("Backup ripristinato con successo!");
                    }
                } else {
                    alert("Il file non è valido o non contiene i dati attesi per fatture e pagamenti F24.");
                }
            } catch (err) {
                alert("Errore nella lettura del file.");
            }
        };
        reader.readAsText(fileObj);
    };

    const stats = useMemo(() => {
        const totalGross = invoices.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
        const taxableIncome = totalGross * CONFIG.COEFF_REDDITIVITA;

        // Calcolo importi dovuti
        const due = {
            saldoINPS: taxableIncome * CONFIG.ALIQUOTA_INPS,
            saldoImposta: (taxableIncome - (taxableIncome * CONFIG.ALIQUOTA_INPS)) * CONFIG.ALIQUOTA_IMPOSTA,
            accontoINPSPrimo: (taxableIncome * CONFIG.ALIQUOTA_INPS) * 0.40,
            accontoImpostaPrimo: ((taxableIncome - (taxableIncome * CONFIG.ALIQUOTA_INPS)) * CONFIG.ALIQUOTA_IMPOSTA) * 0.40,
            accontoINPSSecondo: (taxableIncome * CONFIG.ALIQUOTA_INPS) * 0.40,
            accontoImpostaSecondo: ((taxableIncome - (taxableIncome * CONFIG.ALIQUOTA_INPS)) * CONFIG.ALIQUOTA_IMPOSTA) * 0.60
        };

        // Aggiungi Bolli
        const bolliCount = invoices.filter(inv => parseFloat(inv.amount) > CONFIG.SOGLIA_BOLLO).length;
        due.bolli = bolliCount * CONFIG.IMPORTO_BOLLO;

        // Calcolo importi pagati
        const paid = f24Payments.reduce((acc, p) => {
            acc[p.type] = (acc[p.type] || 0) + parseFloat(p.amount);
            return acc;
        }, {});

        // Totali Tasse
        let totalTaxesDue = due.saldoINPS + due.saldoImposta + due.bolli;
        let totalPaid = (paid['inps-saldo'] || 0) + (paid['imposta-saldo'] || 0) + (paid['bolli'] || 0);

        if (considerAccantonamenti) {
            totalTaxesDue += due.accontoINPSPrimo + due.accontoImpostaPrimo + due.accontoINPSSecondo + due.accontoImpostaSecondo;
            totalPaid += (paid['inps-acconto1'] || 0) + (paid['imposta-acconto1'] || 0) + (paid['inps-acconto2'] || 0) + (paid['imposta-acconto2'] || 0);
        }

        const toSetAside = Math.max(0, totalTaxesDue - totalPaid);
        const netIncome = totalGross - totalTaxesDue; // Net income is always gross - total tax liability

        return {
            totalGross,
            taxableIncome,

            due,
            paid,

            totalTaxesDue,
            totalPaid,
            toSetAside,
            netIncome
        };
    }, [invoices, f24Payments, considerAccantonamenti]);

    const stamps = useMemo(() => {
        // 1. Raccogli e conta i bolli per trimestre
        const quarters = { 1: 0, 2: 0, 3: 0, 4: 0 };

        invoices.forEach(inv => {
            if (parseFloat(inv.amount) > CONFIG.SOGLIA_BOLLO) {
                const month = new Date(inv.date).getMonth() + 1;
                const q = Math.ceil(month / 3);
                quarters[q] = (quarters[q] || 0) + 1;
            }
        });

        // 2. Calcola importi nominali
        let amtQ1 = quarters[1] * CONFIG.IMPORTO_BOLLO;
        let amtQ2 = quarters[2] * CONFIG.IMPORTO_BOLLO;
        let amtQ3 = quarters[3] * CONFIG.IMPORTO_BOLLO;
        let amtQ4 = quarters[4] * CONFIG.IMPORTO_BOLLO;

        // 3. Logica di accumulo (< 250 euro)
        // Se Q1 < 250, si sposta a Q2
        let payQ1 = 0;
        let labelQ1 = "1° Trimestre (Gen-Mar)";
        let labelQ2 = "2° Trimestre (Apr-Giu)";
        let labelQ3 = "3° Trimestre (Lug-Set)";

        if (amtQ1 > 250) {
            payQ1 = amtQ1;
        } else {
            // Cumula su Q2
            amtQ2 += amtQ1;
            labelQ2 = "1° + 2° Trimestre"; // Aggiorna label per chiarezza
            // Q1 diventa 0 da pagare ora
        }

        // Se (nuovo) Q2 < 250, si sposta a Q3
        let payQ2 = 0;
        if (amtQ2 > 250) {
            payQ2 = amtQ2;
        } else {
            // Se non ho pagato Q1 (scivolato qui) e neanche Q2 supera soglia -> tutto a Q3
            // Nota: se ho pagato Q1, amtQ2 è solo il Q2 puro. Ma la logica sopra dice "amtQ2 += amtQ1" solo se Q1 non pagato.
            // Quindi amtQ2 contiene tutto il dovuto finora.
            // Se ancora < 250, sposta a Q3.
            // ECCEZIONE: Se Q1 è stato pagato? No, se Q1 > 250 è stato pagato in `payQ1`. Qui trattiamo il residuo.
            // Ma aspetta: se Q1 > 250, payQ1 = amtQ1. amtQ2 resta solo quello di Q2.
            // Se Q2 puro < 250, posso spostarlo al Q3?
            // La regola dice: "Se l'importo dovuto complessivamente per il primo e secondo trimestre non supera 250 euro..."
            // Quindi si guarda il cumulato non versato.

            // Caso A: Q1 > 250. Pagato. Resta Q2 (puro). Se Q2 < 250, va a Q3?
            // La norma dice "per il primo e secondo trimestre non supera 250". Se ho già pagato il primo, il 'complessivo dovuto' è solo il secondo?
            // Interpretazione comune: si. Il secondo trimestre scade il 30 set, ma se <250 e (1+2 non superava?) no, se 1 pagato, allora 1+2 superava per forza.
            // Rileggendo: "Se l'importo dovuto per il 1° trim non supera 250..." -> allora pago a sett.
            // "Se l'importo dovuto complessivamente per 1° e 2° non supera 250..." -> allora pago a nov.
            // Quindi se Q1 > 250, la prima condizione fallisce -> ho pagato Q1 a maggio.
            // Ora sono a Q2. Posso rimandare Q2 se < 250?
            // La norma non lo dice esplicitamente per il SOLO Q2. Parla di "complessivamente".
            // TUTTAVIA, l'interpretazione prevalente è che la soglia dei 250 vale per il riporto.
            // Se ho pagato il Q1, il cumulato (1+2) superava sicuramente 250 (perché 1 da solo superava).
            // Quindi il Q2 VA PAGATO il 30 settembre anche se basso?
            // O si somma al Q3?
            // Diritto pratico: Se Q1 versato, Q2 si versa 30/09. Non c'è slittamento Q2->Q3 se Q1 era > 250.
            // Modifica per semplicità: Se `payQ1 > 0` (quindi Q1 pagato autonomamente), allora Q2 si paga, punto.
            // Se `payQ1 == 0` (quindi Q1 accorpato a Q2), allora controlliamo la somma se < 250.

            if (payQ1 > 0) {
                // Q1 pagato separatamente. Q2 si paga a settembre (non c'è regola esplicita di rinvio solo per Q2 se Q1 alto).
                payQ2 = amtQ2;
            } else {
                // Q1 era basso ed è in amtQ2.
                // Controlliamo se la somma (amtQ2) è ancora bassa
                amtQ3 += amtQ2;
                labelQ3 = "1° + 2° + 3° Trimestre";
                // Q2 diventa 0
            }
        }

        let payQ3 = amtQ3; // Q3 si paga sempre (il 30 Nov)
        let payQ4 = amtQ4; // Q4 si paga sempre (28 Feb)

        const deadlines = [
            { q: 1, label: labelQ1, deadline: "31 Maggio", amount: payQ1, count: quarters[1] },
            { q: 2, label: labelQ2, deadline: "30 Settembre", amount: payQ2, count: quarters[2] + (payQ1 === 0 ? quarters[1] : 0) },
            { q: 3, label: labelQ3, deadline: "30 Novembre", amount: payQ3, count: quarters[3] + (payQ2 === 0 ? quarters[2] + (payQ1 === 0 ? quarters[1] : 0) : 0) },
            { q: 4, label: "4° Trimestre (Ott-Dic)", deadline: "28 Febbraio (anno succ.)", amount: payQ4, count: quarters[4] },
        ];

        // Deduct payments logic
        let remainingPaid = f24Payments
            .filter(p => p.type === 'bolli')
            .reduce((sum, p) => sum + parseFloat(p.amount), 0);

        return deadlines.map(d => {
            if (d.amount <= 0) return d; // Already 0 (deferred)

            if (remainingPaid >= d.amount) {
                remainingPaid -= d.amount;
                return { ...d, amount: 0 };
            } else {
                const newAmount = d.amount - remainingPaid;
                remainingPaid = 0;
                return { ...d, amount: newAmount };
            }
        }).filter(d => d.amount > 0);
    }, [invoices, f24Payments]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.amount || !formData.number) return;
        const amountNum = parseFloat(formData.amount);

        if (editingId) {
            const updatedInvoices = invoices.map(inv =>
                inv.id === editingId
                    ? { ...inv, number: formData.number, date: formData.date, amount: amountNum }
                    : inv
            );
            setInvoices(updatedInvoices.sort((a, b) => new Date(b.date) - new Date(a.date)));
            setEditingId(null);
        } else {
            const newInvoice = {
                id: Date.now(),
                number: formData.number,
                date: formData.date,
                amount: amountNum
            };
            setInvoices([...invoices, newInvoice].sort((a, b) => new Date(b.date) - new Date(a.date)));
        }

        setFormData({ number: '', date: new Date().toISOString().split('T'), amount: '' });
    };

    const handleEdit = (inv) => {
        setFormData({
            number: inv.number,
            date: inv.date,
            amount: inv.amount
        });
        setEditingId(inv.id);
        setActiveTab('invoices');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData({ number: '', date: new Date().toISOString().split('T'), amount: '' });
    };

    const handleDelete = (id) => {
        if (confirm('Sicuro di voler eliminare questa fattura?')) {
            setInvoices(invoices.filter(i => i.id !== id));
            if (editingId === id) handleCancelEdit();
        }
    };

    const formatMoney = (val) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(val);

    const renderDashboard = () => (
        <div className="space-y-6 fade-in">
            {/* Toggle per Accantonamenti */}
            <div className="mb-6 flex items-center space-x-3">
                <label htmlFor="toggle-accantonamenti" className="text-sm font-medium text-gray-700">Considera acconti</label>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        id="toggle-accantonamenti"
                        className="sr-only peer"
                        checked={considerAccantonamenti}
                        onChange={() => setConsiderAccantonamenti(!considerAccantonamenti)}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                    title="Fatturato Totale"
                    value={formatMoney(stats.totalGross)}
                    subtext="Lordo incassato (2025)"
                    colorClass="bg-blue-600"
                    icon="trendingUp"
                />
                <StatCard
                    title="Da Accantonare"
                    value={formatMoney(stats.toSetAside)}
                    subtext={considerAccantonamenti ? "Saldo Tasse 2025 + Acconti 2026" : "Saldo Tasse 2025"}
                    colorClass="bg-orange-500"
                    icon="alert"
                />
                <StatCard
                    title="Netto Reale"
                    value={formatMoney(stats.netIncome)}
                    subtext={considerAccantonamenti ? "Al netto di Saldo Tasse 2025 e Acconti 2026" : "Al netto delle tasse 2025"}
                    colorClass="bg-green-600"
                    icon="check"
                />
            </div>

            <div className="card p-6">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <Icon name="piggy" className="text-blue-600" />
                    Riepilogo Fiscale 2025 {considerAccantonamenti && "+ Acconti 2026"}
                </h2>
                <div className="space-y-4">
                    <div className="flex justify-between border-b pb-2">
                        <span className="text-gray-600">Imponibile Fiscale (78%)</span>
                        <span className="font-medium">{formatMoney(stats.taxableIncome)}</span>
                    </div>

                    {/* Header tabella */}
                    <div className="grid grid-cols-4 text-xs font-bold text-gray-400 uppercase border-b pb-2">
                        <span className="col-span-2">Voce</span>
                        <span className="text-right">Dovuto</span>
                        <span className="text-right">Pagato</span>
                    </div>

                    <div className="grid grid-cols-4 text-sm border-b pb-2 items-center">
                        <span className="col-span-2 text-gray-600">INPS Gestione Separata ({(CONFIG.ALIQUOTA_INPS * 100).toFixed(2)}%)</span>
                        <span className="text-right font-medium text-red-500">{formatMoney(stats.due.saldoINPS)}</span>
                        <span className="text-right font-medium text-green-600">{formatMoney(stats.paid['inps-saldo'] || 0)}</span>
                    </div>
                    <div className="grid grid-cols-4 text-sm border-b pb-2 items-center">
                        <span className="col-span-2 text-gray-600">Imposta Sostitutiva (5%)</span>
                        <span className="text-right font-medium text-red-500">{formatMoney(stats.due.saldoImposta)}</span>
                        <span className="text-right font-medium text-green-600">{formatMoney(stats.paid['imposta-saldo'] || 0)}</span>
                    </div>
                    <div className="grid grid-cols-4 text-sm border-b pb-2 items-center">
                        <span className="col-span-2 text-gray-600">Bolli su Fatture</span>
                        <span className="text-right font-medium text-red-500">{formatMoney(stats.due.bolli)}</span>
                        <span className="text-right font-medium text-green-600">{formatMoney(stats.paid['bolli'] || 0)}</span>
                    </div>
                    {considerAccantonamenti && (
                        <>
                            <div className="grid grid-cols-4 text-sm border-b pb-2 items-center">
                                <span className="col-span-2 text-gray-600">1° Acconto INPS 2026 (40%)</span>
                                <span className="text-right font-medium text-red-500">{formatMoney(stats.due.accontoINPSPrimo)}</span>
                                <span className="text-right font-medium text-green-600">{formatMoney(stats.paid['inps-acconto1'] || 0)}</span>
                            </div>
                            <div className="grid grid-cols-4 text-sm border-b pb-2 items-center">
                                <span className="col-span-2 text-gray-600">1° Acconto Imposta 2026 (40%)</span>
                                <span className="text-right font-medium text-red-500">{formatMoney(stats.due.accontoImpostaPrimo)}</span>
                                <span className="text-right font-medium text-green-600">{formatMoney(stats.paid['imposta-acconto1'] || 0)}</span>
                            </div>
                            <div className="grid grid-cols-4 text-sm border-b pb-2 items-center">
                                <span className="col-span-2 text-gray-600">2° Acconto INPS 2026 (40%)</span>
                                <span className="text-right font-medium text-red-500">{formatMoney(stats.due.accontoINPSSecondo)}</span>
                                <span className="text-right font-medium text-green-600">{formatMoney(stats.paid['inps-acconto2'] || 0)}</span>
                            </div>
                            <div className="grid grid-cols-4 text-sm border-b pb-2 items-center">
                                <span className="col-span-2 text-gray-600">2° Acconto Imposta 2026 (60%)</span>
                                <span className="text-right font-medium text-red-500">{formatMoney(stats.due.accontoImpostaSecondo)}</span>
                                <span className="text-right font-medium text-green-600">{formatMoney(stats.paid['imposta-acconto2'] || 0)}</span>
                            </div>
                        </>
                    )}
                    <div className="flex justify-between pt-2 bg-blue-50 p-3 rounded-lg flex-col sm:flex-row gap-2">
                        <div className="flex justify-between w-full">
                            <span className="font-bold text-blue-900">Totale Dovuto</span>
                            <span className="font-bold text-blue-900">{formatMoney(stats.totalTaxesDue)}</span>
                        </div>
                        <div className="flex justify-between w-full sm:border-l sm:pl-4 sm:border-blue-200">
                            <span className="font-bold text-green-700">Totale Pagato</span>
                            <span className="font-bold text-green-700">{formatMoney(stats.totalPaid)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderInvoices = () => (
        <div className="space-y-6 fade-in">
            <div className={`card p-6 text-white transition-colors duration-300 ${editingId ? 'bg-orange-600' : 'bg-slate-800'}`}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">{editingId ? 'Modifica Fattura' : 'Nuova Fattura'}</h3>
                    {editingId && (
                        <button onClick={handleCancelEdit} className="text-white bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-xs flex items-center gap-1">
                            <Icon name="x" size={14} /> Annulla
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div>
                        <label className="block text-xs text-white/70 mb-1">Numero</label>
                        <input
                            type="text"
                            required
                            value={formData.number}
                            onChange={e => setFormData({ ...formData, number: e.target.value })}
                            className="w-full bg-black/20 border-none rounded p-2 text-white placeholder-white/40 focus:ring-2 focus:ring-white/50"
                            placeholder="Es. 1/2025"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-white/70 mb-1">Data</label>
                        <input
                            type="date"
                            required
                            value={formData.date}
                            onChange={e => setFormData({ ...formData, date: e.target.value })}
                            className="w-full bg-black/20 border-none rounded p-2 text-white focus:ring-2 focus:ring-white/50"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-white/70 mb-1">Importo Lordo (€)</label>
                        <input
                            type="number"
                            step="0.01"
                            required
                            value={formData.amount}
                            onChange={e => setFormData({ ...formData, amount: e.target.value })}
                            className="w-full bg-black/20 border-none rounded p-2 text-white placeholder-white/40 focus:ring-2 focus:ring-white/50"
                            placeholder="0.00"
                        />
                    </div>
                    <button type="submit" className="bg-white text-slate-900 hover:bg-gray-100 font-bold py-2 px-4 rounded transition flex justify-center items-center gap-2">
                        {editingId ? <Icon name="check" size={18} /> : <Icon name="plus" size={18} />}
                        {editingId ? 'Aggiorna' : 'Aggiungi'}
                    </button>
                </form>
            </div>

            <div className="card overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50 border-b">
                            <th className="p-4 font-semibold text-gray-600">Data</th>
                            <th className="p-4 font-semibold text-gray-600">Numero</th>
                            <th className="p-4 font-semibold text-gray-600">Importo</th>
                            <th className="p-4 font-semibold text-gray-600 text-right">Azioni</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoices.length === 0 ? (
                            <tr><td colSpan="4" className="p-8 text-center text-gray-400">Nessuna fattura inserita</td></tr>
                        ) : (
                            invoices.map(inv => (
                                <tr key={inv.id} className={`border-b last:border-0 hover:bg-gray-50 ${editingId === inv.id ? 'bg-orange-50' : ''}`}>
                                    <td className="p-4 text-gray-800">{new Date(inv.date).toLocaleDateString('it-IT')}</td>
                                    <td className="p-4 text-gray-800 font-medium">#{inv.number}</td>
                                    <td className="p-4 text-gray-800 font-bold">{formatMoney(inv.amount)}</td>
                                    <td className="p-4 text-right flex justify-end gap-2">
                                        <button
                                            onClick={() => handleEdit(inv)}
                                            className="text-blue-500 hover:text-blue-700 p-1 bg-blue-50 rounded-full hover:bg-blue-100 transition"
                                            title="Modifica"
                                        >
                                            <Icon name="edit" size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(inv.id)}
                                            className="text-red-500 hover:text-red-700 p-1 bg-red-50 rounded-full hover:bg-red-100 transition"
                                            title="Elimina"
                                        >
                                            <Icon name="trash" size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );

    const renderDeadlines = () => {
        const giugnoINPS = stats.due.saldoINPS + stats.due.accontoINPSPrimo;
        const giugnoImposta = stats.due.saldoImposta + stats.due.accontoImpostaPrimo;
        const giugnoTotaleDovuto = giugnoINPS + giugnoImposta;

        const giugnoPagato = (stats.paid['inps-saldo'] || 0) +
            (stats.paid['imposta-saldo'] || 0) +
            (stats.paid['inps-acconto1'] || 0) +
            (stats.paid['imposta-acconto1'] || 0);

        const novembreINPS = stats.due.accontoINPSSecondo;
        const novembreImposta = stats.due.accontoImpostaSecondo;
        const novembreTotaleDovuto = novembreINPS + novembreImposta;

        const novembrePagato = (stats.paid['inps-acconto2'] || 0) +
            (stats.paid['imposta-acconto2'] || 0);

        const scadenze = [
            {
                id: 'giugno',
                data: "30 Giugno 2026",
                titolo: "Saldo 2025 + 1° Acconto 2026",
                totale: giugnoTotaleDovuto,
                pagato: giugnoPagato,
                residuo: Math.max(0, giugnoTotaleDovuto - giugnoPagato),
                dettagli: [
                    { label: "Saldo INPS 2025", val: stats.due.saldoINPS, paid: stats.paid['inps-saldo'] || 0 },
                    { label: "Saldo Imposta 2025", val: stats.due.saldoImposta, paid: stats.paid['imposta-saldo'] || 0 },
                    { label: "1° Acconto INPS 2026 (40%)", val: stats.due.accontoINPSPrimo, paid: stats.paid['inps-acconto1'] || 0 },
                    { label: "1° Acconto Imposta 2026 (40%)", val: stats.due.accontoImpostaPrimo, paid: stats.paid['imposta-acconto1'] || 0 },
                ]
            },
            {
                id: 'novembre',
                data: "30 Novembre 2026",
                titolo: "2° Acconto 2026",
                totale: novembreTotaleDovuto,
                pagato: novembrePagato,
                residuo: Math.max(0, novembreTotaleDovuto - novembrePagato),
                dettagli: [
                    { label: "2° Acconto INPS 2026 (40%)", val: stats.due.accontoINPSSecondo, paid: stats.paid['inps-acconto2'] || 0 },
                    { label: "2° Acconto Imposta 2026 (60%)", val: stats.due.accontoImpostaSecondo, paid: stats.paid['imposta-acconto2'] || 0 },
                ]
            }
        ];

        return (
            <div className="space-y-6 fade-in">

                <div className="card p-5 border-l-8 border-purple-500">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="bg-purple-100 p-2 rounded-full text-purple-600"><Icon name="stamp" /></div>
                        <h3 className="font-bold text-gray-800 text-lg">Scadenze Bolli (F24)</h3>
                    </div>
                    {stamps.length === 0 ? (
                        <p className="text-gray-500 text-sm">
                            {stats.due.bolli > 0
                                ? "Tutti i bolli sono stati pagati!"
                                : `Nessun bollo da pagare finora (nessuna fattura sopra i ${CONFIG.SOGLIA_BOLLO}€).`}
                        </p>
                    ) : <div className="grid gap-3">
                        {stamps.map((s, idx) => {
                            // Calculate paid amount for bolli in this quarter
                            // Note: Simple logic, assumes date match or manual reconciliation if we were strict.
                            // Here we just check total paid 'bolli' vs total due?
                            // Actually, we don't have quarterly breakdown for Bollo payments yet in the logic above (just total 'bolli').
                            // For now, let's show total valid bolli vs total paid bolli globally in the header, or just list them here.
                            // Improvement: Check if there is a payment in the corresponding timeframe? Too complex for now.
                            // Let's just show the calculated due.
                            return (
                                <div key={idx} className="flex justify-between items-center bg-purple-50 p-3 rounded-md">
                                    <div>
                                        <div className="font-bold text-purple-900">{s.label}</div>
                                        <div className="text-xs text-purple-600">Scadenza: {s.deadline}</div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-bold text-gray-800">{formatMoney(s.amount)}</div>
                                        <div className="text-xs text-gray-500">{s.count} bolli</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    }
                    <p className="text-xs text-gray-400 mt-3">*Il bollo si paga trimestralmente se l'importo totale supera 250€. Sotto tale soglia si può cumulare al trimestre successivo.</p>
                </div>

                <h3 className="font-bold text-gray-700 text-lg mt-8">Tasse e Contributi (Stima)</h3>

                <div className="space-y-4">
                    {scadenze.map((scad) => (
                        <div key={scad.id} className="card overflow-hidden">
                            <div className="p-5 border-l-8 border-blue-500 flex flex-col md:flex-row justify-between items-center cursor-pointer hover:bg-gray-50 transition"
                                onClick={() => setExpandedDeadline(expandedDeadline === scad.id ? null : scad.id)}>
                                <div className="mb-2 md:mb-0">
                                    <div className="text-sm font-bold text-blue-600 uppercase tracking-wide mb-1">{scad.data}</div>
                                    <h4 className="text-xl font-bold text-gray-800">{scad.titolo}</h4>
                                </div>
                                <div className="text-right flex items-center gap-4">
                                    <div>
                                        <div className="text-sm text-gray-400">Totale</div>
                                        <div className="text-xl font-bold text-gray-800">{formatMoney(scad.totale)}</div>
                                        {scad.residuo < scad.totale && (
                                            <div className={`text-xs font-bold ${scad.residuo <= 0.01 ? 'text-green-600' : 'text-orange-500'}`}>
                                                {scad.residuo <= 0.01 ? 'SALDATO' : `Restano ${formatMoney(scad.residuo)}`}
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-gray-400">
                                        {expandedDeadline === scad.id ? <Icon name="chevronUp" /> : <Icon name="chevronDown" />}
                                    </div>
                                </div>
                            </div>

                            {expandedDeadline === scad.id && (
                                <div className="bg-slate-50 p-4 border-t border-gray-100">
                                    <h5 className="text-xs font-bold text-gray-500 uppercase mb-2">Composizione Importo</h5>
                                    <div className="space-y-2">
                                        {scad.dettagli.map((d, i) => (
                                            <div key={i} className="flex justify-between text-sm items-center">
                                                <span className="text-gray-600">{d.label}</span>
                                                <div className="flex gap-4">
                                                    <span className="text-gray-400 text-xs mt-1">
                                                        (Pagato: {formatMoney(d.paid)})
                                                    </span>
                                                    <span className={`font-medium ${d.val - d.paid <= 0.01 ? 'text-green-600' : 'text-gray-900'}`}>
                                                        {formatMoney(d.val)}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    const renderF24Form = () => (
        <div className={`card p-6 text-white transition-colors duration-300 ${editingF24Id ? 'bg-orange-600' : 'bg-slate-800'}`}>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">{editingF24Id ? 'Modifica Pagamento F24' : 'Nuovo Pagamento F24'}</h3>
                {editingF24Id && (
                    <button onClick={handleCancelEditF24} className="text-white bg-white/20 hover:bg-white/30 px-3 py-1 rounded text-xs flex items-center gap-1">
                        <Icon name="x" size={14} /> Annulla
                    </button>
                )}
            </div>

            <form onSubmit={handleSubmitF24} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                    <label className="block text-xs text-white/70 mb-1">Data</label>
                    <input
                        type="date"
                        required
                        value={formDataF24.date}
                        onChange={e => setFormDataF24({ ...formDataF24, date: e.target.value })}
                        className="w-full bg-black/20 border-none rounded p-2 text-white focus:ring-2 focus:ring-white/50"
                    />
                </div>
                <div>
                    <label className="block text-xs text-white/70 mb-1">Importo (€)</label>
                    <input
                        type="number"
                        step="0.01"
                        required
                        value={formDataF24.amount}
                        onChange={e => setFormDataF24({ ...formDataF24, amount: e.target.value })}
                        className="w-full bg-black/20 border-none rounded p-2 text-white placeholder-white/40 focus:ring-2 focus:ring-white/50"
                        placeholder="0.00"
                    />
                </div>
                <div>
                    <label className="block text-xs text-white/70 mb-1">Tipo Pagamento</label>
                    <select
                        required
                        value={formDataF24.type}
                        onChange={e => setFormDataF24({ ...formDataF24, type: e.target.value })}
                        className="w-full bg-black/20 border-none rounded p-2 text-white focus:ring-2 focus:ring-white/50"
                    >
                        <option value="" disabled>Seleziona tipo...</option>
                        {f24PaymentTypes.map(type => (
                            <option key={type.id} value={type.id}>{type.label}</option>
                        ))}
                    </select>
                </div>
                <button type="submit" className="bg-white text-slate-900 hover:bg-gray-100 font-bold py-2 px-4 rounded transition flex justify-center items-center gap-2">
                    {editingF24Id ? <Icon name="check" size={18} /> : <Icon name="plus" size={18} />}
                    {editingF24Id ? 'Aggiorna' : 'Aggiungi'}
                </button>
            </form>
        </div>
    );

    const handleSubmitF24 = (e) => {
        e.preventDefault();
        if (!formDataF24.amount || !formDataF24.date || !formDataF24.type) return;
        const amountNum = parseFloat(formDataF24.amount);

        if (editingF24Id) {
            const updatedF24Payments = f24Payments.map(payment =>
                payment.id === editingF24Id
                    ? { ...payment, date: formDataF24.date, amount: amountNum, type: formDataF24.type }
                    : payment
            );
            setF24Payments(updatedF24Payments.sort((a, b) => new Date(b.date) - new Date(a.date)));
            setEditingF24Id(null);
        } else {
            const newF24Payment = {
                id: Date.now(),
                date: formDataF24.date,
                amount: amountNum,
                type: formDataF24.type
            };
            setF24Payments([...f24Payments, newF24Payment].sort((a, b) => new Date(b.date) - new Date(a.date)));
        }

        setFormDataF24({ date: new Date().toISOString().split('T')[0], amount: '', type: '' });
    };

    const handleEditF24 = (payment) => {
        setFormDataF24({
            date: payment.date,
            amount: payment.amount,
            type: payment.type
        });
        setEditingF24Id(payment.id);
        setActiveTab('f24'); // Or a new tab for F24 payments
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEditF24 = () => {
        setEditingF24Id(null);
        setFormDataF24({ date: new Date().toISOString().split('T')[0], amount: '', type: '' });
    };

    const handleDeleteF24 = (id) => {
        if (confirm('Sicuro di voler eliminare questo pagamento F24?')) {
            setF24Payments(f24Payments.filter(p => p.id !== id));
            if (editingF24Id === id) handleCancelEditF24();
        }
    };

    const renderF24List = () => (
        <div className="card overflow-hidden">
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="bg-gray-50 border-b">
                        <th className="p-4 font-semibold text-gray-600">Data</th>
                        <th className="p-4 font-semibold text-gray-600">Tipo</th>
                        <th className="p-4 font-semibold text-gray-600">Importo</th>
                        <th className="p-4 font-semibold text-gray-600 text-right">Azioni</th>
                    </tr>
                </thead>
                <tbody>
                    {f24Payments.length === 0 ? (
                        <tr><td colSpan="4" className="p-8 text-center text-gray-400">Nessun pagamento F24 inserito</td></tr>
                    ) : (
                        f24Payments.map(payment => (
                            <tr key={payment.id} className={`border-b last:border-0 hover:bg-gray-50 ${editingF24Id === payment.id ? 'bg-orange-50' : ''}`}>
                                <td className="p-4 text-gray-800">{new Date(payment.date).toLocaleDateString('it-IT')}</td>
                                <td className="p-4 text-gray-800 capitalize">{f24PaymentTypes.find(t => t.id === payment.type)?.label || payment.type.replace('-', ' ')}</td>
                                <td className="p-4 text-gray-800 font-bold">{formatMoney(payment.amount)}</td>
                                <td className="p-4 text-right flex justify-end gap-2">
                                    <button
                                        onClick={() => handleEditF24(payment)}
                                        className="text-blue-500 hover:text-blue-700 p-1 bg-blue-50 rounded-full hover:bg-blue-100 transition"
                                        title="Modifica"
                                    >
                                        <Icon name="edit" size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteF24(payment.id)}
                                        className="text-red-500 hover:text-red-700 p-1 bg-red-50 rounded-full hover:bg-red-100 transition"
                                        title="Elimina"
                                    >
                                        <Icon name="trash" size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto min-h-screen p-4 md:p-8">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">MyPartitaIVA</h1>
                    <p className="text-slate-500">Regime Forfettario (Start-up 5%)</p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={downloadBackup}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-md text-sm transition shadow"
                    >
                        <Icon name="download" size={16} /> Backup
                    </button>

                    <label className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 text-white px-3 py-2 rounded-md text-sm transition shadow cursor-pointer">
                        <Icon name="upload" size={16} /> Ripristina
                        <input type="file" onChange={importBackup} className="hidden" accept=".json" />
                    </label>
                </div>
            </header>

            <div className="flex space-x-2 mb-6 bg-white p-1 rounded-lg shadow-sm w-fit">
                <button onClick={() => setActiveTab('dashboard')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'dashboard' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>Dashboard</button>
                <button onClick={() => setActiveTab('invoices')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'invoices' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>Fatture</button>
                <button onClick={() => setActiveTab('deadlines')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'deadlines' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>Scadenze</button>
                {/* Add tab for F24 Payments */}
                <button onClick={() => setActiveTab('f24')} className={`px-4 py-2 rounded-md text-sm font-medium transition ${activeTab === 'f24' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>Pagamenti F24</button>
            </div>

            <main>
                {activeTab === 'dashboard' && renderDashboard()}
                {activeTab === 'invoices' && renderInvoices()}
                {activeTab === 'deadlines' && renderDeadlines()}
                {/* Render F24 form and list */}
                {activeTab === 'f24' && (
                    <div className="space-y-6 fade-in">
                        {renderF24Form()}
                        {renderF24List()}
                    </div>
                )}
            </main>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
