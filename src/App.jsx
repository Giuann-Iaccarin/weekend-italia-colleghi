import {
    AlertTriangle,
    Bed,
    Calendar,
    Check,
    CheckCircle2,
    Compass,
    Copy,
    ExternalLink,
    MapPin,
    Plane,
    RotateCcw,
    ShieldCheck,
    Star,
    ThumbsDown,
    ThumbsUp,
    Utensils,
    Wallet
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import trip from './data/trip';

const { meta, destinations } = trip;
const STORAGE_KEY = `trip_state_${meta.slug}_v1`;
const eur = (n) => `${Math.round(n).toLocaleString('it-IT')}€`;
const VALID_IDS = new Set(destinations.map((d) => d.id));

const bookingSearch = (d) =>
    `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(d.bookingQuery || d.name)}&checkin=${meta.checkin}&checkout=${meta.checkout}&group_adults=${meta.guests}&no_rooms=${meta.rooms || 1}&selected_currency=EUR`;

const stayTotal = (stay, nights) => (stay.total * nights) / meta.nights;

const cheapest = (arr, key) => arr.reduce((a, b) => (key(b) < key(a) ? b : a), arr[0]);

function defaultSelection(d) {
    return {
        transportId: d.transport?.length ? cheapest(d.transport, (t) => t.perPerson).id : 'origins',
        stayId: cheapest(d.stays, (s) => s.total).id
    };
}

function computeQuote(d, sel, opts) {
    let transport;
    if (meta.noTransport) {
        transport = { id: 'none', label: 'Trasporto non incluso', perPerson: 0, estimate: false };
    } else if (d.originCosts) {
        const counts = opts.origCounts || {};
        const tot = meta.origins.reduce((a, o) => a + (counts[o.id] ?? o.count) * (d.originCosts[o.id]?.perPerson || 0), 0);
        const people = meta.origins.reduce((a, o) => a + (counts[o.id] ?? o.count), 0) || meta.guests;
        transport = {
            id: 'origins',
            label: 'Treno da ' + meta.origins.map((o) => o.label).join(' / '),
            perPerson: tot / people,
            estimate: meta.origins.some((o) => d.originCosts[o.id]?.estimate)
        };
    } else {
        transport = d.transport.find((t) => t.id === sel.transportId) || d.transport[0];
    }
    const stay = d.stays.find((s) => s.id === sel.stayId) || d.stays[0];
    const days = opts.nights + 1;
    const transportTot = transport.perPerson * meta.guests;
    const stayTot = stayTotal(stay, opts.nights);
    const localTot = (d.localPerPerson || 0) * meta.guests;
    const foodTot = d.foodPerDay * days * meta.guests;
    const extraTot = opts.extraPerPerson * meta.guests;
    const total = transportTot + stayTot + localTot + foodTot + extraTot;
    return {
        transport,
        stay,
        days,
        transportTot,
        stayTot,
        localTot,
        foodTot,
        extraTot,
        total,
        perPerson: total / meta.guests
    };
}

function Badge({ ok, children }) {
    return (
        <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}
        >
            {ok ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
            {children}
        </span>
    );
}

export default function App() {
    const readHash = () => {
        const m = window.location.hash.match(/meta=([\w-]+)/);
        return m && VALID_IDS.has(m[1]) ? m[1] : null;
    };
    const saved = (() => {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch {
            return {};
        }
    })();

    const [activeId, setActiveId] = useState(readHash() || saved.activeId || destinations[0].id);
    const [selections, setSelections] = useState(saved.selections || {});
    const [nights, setNights] = useState(saved.nights || meta.nights);
    const [extraPerPerson, setExtraPerPerson] = useState(saved.extraPerPerson ?? meta.extraPerPerson);
    const [budget, setBudget] = useState(saved.budget ?? meta.budgetPerPerson);
    const [foodOverride, setFoodOverride] = useState(saved.foodOverride || {});
    const [origCounts, setOrigCounts] = useState(saved.origCounts || {});
    const [copied, setCopied] = useState(false);
    const [flt, setFlt] = useState({ area: 'all', zone: 'all', interests: [], match: 'any', climate: 'all', mode: 'all', maxPP: meta.filters?.defaultMax || 0, sort: 'costo' });
    const setF = (patch) => setFlt((f) => ({ ...f, ...patch }));
    const toggleInterest = (id) =>
        setFlt((f) => ({ ...f, interests: f.interests.includes(id) ? f.interests.filter((x) => x !== id) : [...f.interests, id] }));

    useEffect(() => {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ activeId, selections, nights, extraPerPerson, budget, foodOverride, origCounts })
        );
    }, [activeId, selections, nights, extraPerPerson, budget, foodOverride, origCounts]);

    const withFood = (d) => ({ ...d, foodPerDay: foodOverride[d.id] ?? d.foodPerDay });
    const selFor = (d) => ({ ...defaultSelection(d), ...(selections[d.id] || {}) });

    const summariesAll = useMemo(
        () =>
            destinations
                .map((raw) => {
                    const d = withFood(raw);
                    return { d: raw, q: computeQuote(d, selFor(raw), { nights, extraPerPerson, origCounts }) };
                })
                .sort((a, b) => a.q.perPerson - b.q.perPerson),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [selections, nights, extraPerPerson, foodOverride, origCounts]
    );

    const matchCount = (d) => flt.interests.filter((i) => (d.interests || []).includes(i)).length;
    const passes = (s) => {
        const d = s.d;
        if (flt.area !== 'all' && d.area !== flt.area) return false;
        if (flt.zone !== 'all' && d.zone !== flt.zone) return false;
        if (flt.climate !== 'all' && d.climate !== flt.climate) return false;
        if (flt.mode !== 'all' && !(d.modes || [d.mode]).includes(flt.mode)) return false;
        if (flt.maxPP && s.q.perPerson > flt.maxPP) return false;
        if (flt.interests.length) {
            const n = matchCount(d);
            if (flt.match === 'all' ? n < flt.interests.length : n < 1) return false;
        }
        return true;
    };
    const summaries = summariesAll
        .filter(passes)
        .sort((a, b) =>
            flt.sort === 'match' && flt.interests.length
                ? matchCount(b.d) - matchCount(a.d) || a.q.perPerson - b.q.perPerson
                : a.q.perPerson - b.q.perPerson
        );
    const maxPrice = Math.ceil(Math.max(...summariesAll.map((x) => x.q.perPerson)) / 50) * 50;
    const active = summaries.find((x) => x.d.id === activeId)?.d || summaries[0]?.d || destinations[0];
    const activeD = withFood(active);
    const sel = selFor(active);
    const q = computeQuote(activeD, sel, { nights, extraPerPerson, origCounts });
    const maxPP = Math.max(...summaries.map((s) => s.q.perPerson), budget);
    const rank = summaries.findIndex((s) => s.d.id === active.id) + 1;
    const overBudget = q.perPerson > budget;

    const chooseDest = (id) => {
        setActiveId(id);
        window.history.replaceState(null, '', `#meta=${id}`);
    };
    const setSel = (patch) => setSelections((s) => ({ ...s, [active.id]: { ...selFor(active), ...patch } }));
    const resetAll = () => {
        setSelections({});
        setNights(meta.nights);
        setExtraPerPerson(meta.extraPerPerson);
        setBudget(meta.budgetPerPerson);
        setFoodOverride({});
        setOrigCounts({});
    };

    const copyQuote = async () => {
        const lines = [
            `${active.flag} PREVENTIVO ${meta.shortTitle.toUpperCase()}: ${active.name} (${meta.guests} persone)`,
            `📅 ${meta.datesLabel} (${nights} notti)`,
            meta.noTransport ? null : `🚆 ${q.transport.label}: ${eur(q.transport.perPerson)}/persona${q.transport.estimate ? ' (stima)' : ''}`,
            `🏠 ${q.stay.name}: ${eur(q.stayTot)} totale (${eur(q.stayTot / meta.guests)}/persona)`,
            `🍝 Cibo e spese (${q.days} giorni): ${eur(q.foodTot / meta.guests)}/persona`,
            q.localTot ? `🚌 Trasporti in loco: ${eur(q.localTot / meta.guests)}/persona` : null,
            q.extraTot ? `🎟️ Extra/attività: ${eur(q.extraTot / meta.guests)}/persona` : null,
            ``,
            `💰 TOTALE: ${eur(q.total)} per ${meta.guests} → ${eur(q.perPerson)}/persona`,
            `🎯 Budget ${eur(budget)}/persona: ${overBudget ? `sforato di ${eur(q.perPerson - budget)}` : `OK, restano ${eur(budget - q.perPerson)}`}`,
            ``,
            `🔗 ${window.location.href.split('#')[0]}#meta=${active.id}`
        ].filter((l) => l !== null);
        try {
            await navigator.clipboard.writeText(lines.join('\n'));
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch {
            window.prompt('Copia il preventivo:', lines.join('\n'));
        }
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50/40 to-indigo-50/70 text-slate-900 pb-20">
            <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md text-white shadow-lg border-b border-white/10">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
                    <a href="#top" className="flex items-center gap-2 min-w-0">
                        <Plane className="w-5 h-5 text-cyan-300 shrink-0" />
                        <span className="font-extrabold text-sm sm:text-base truncate">
                            {active.flag} {active.name} • {eur(q.perPerson)}/persona
                        </span>
                    </a>
                    <nav className="hidden md:flex items-center gap-4 text-xs font-bold text-slate-300">
                        <a href="#confronto" className="hover:text-white">Confronto</a>
                        {!meta.noTransport && <a href="#trasporto" className="hover:text-white">Trasporto</a>}
                        <a href="#alloggi" className="hover:text-white">Alloggi</a>
                        <a href="#cosa-vedere" className="hover:text-white">Cosa vedere</a>
                        <a href="#itinerario" className="hover:text-white">Itinerario</a>
                        <a href="#preventivo" className="px-3 py-1.5 rounded-full bg-emerald-400 text-slate-950">Preventivo</a>
                    </nav>
                </div>
            </header>

            <main id="top" className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-10">
                {/* HERO */}
                <section className={`rounded-3xl overflow-hidden shadow-xl bg-linear-to-br ${meta.gradient} text-white p-6 sm:p-10`}>
                    <div className="flex flex-wrap gap-2 mb-3 text-xs font-extrabold">
                        <span className="px-3 py-1 rounded-full bg-white text-slate-950">{meta.guests} persone da {meta.departure}</span>
                        <span className="px-3 py-1 rounded-full bg-white/20 border border-white/30">{meta.filters ? `${summaries.length} di ${destinations.length}` : destinations.length} mete a confronto</span>
                        <span className="px-3 py-1 rounded-full bg-white/20 border border-white/30">{meta.datesLabel}</span>
                    </div>
                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight">{meta.title}</h1>
                    <p className="mt-3 text-sm sm:text-base text-white/90 max-w-3xl">{meta.description}</p>
                    <div className="flex flex-wrap gap-2.5 pt-4 text-xs font-extrabold">
                        <a href="#confronto" className="px-4 py-2 rounded-full bg-cyan-300 text-slate-950 shadow-lg">⚖️ Confronta le mete ↓</a>
                        <a href="#preventivo" className="px-4 py-2 rounded-full bg-emerald-300 text-slate-950 shadow-lg">📋 Preventivo {active.name} ({eur(q.perPerson)}) ↓</a>
                    </div>
                    <p className="mt-4 text-[11px] text-white/80">{meta.lastUpdated} • {meta.priceSources}</p>
                </section>

                {meta.filters && (
                    <section id="filtri" className="scroll-mt-20 bg-white rounded-2xl border border-slate-200 shadow-md p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-xl font-extrabold">🎯 Trova la meta giusta: filtri per interessi</h2>
                            <button type="button" onClick={() => setFlt({ area: 'all', zone: 'all', interests: [], match: 'any', climate: 'all', mode: 'all', maxPP: meta.filters?.defaultMax || 0, sort: 'costo' })} className="text-xs font-bold text-indigo-600 cursor-pointer">Azzera filtri</button>
                        </div>
                        <div>
                            <div className="text-xs font-bold text-slate-500 mb-1.5">Dove</div>
                            <div className="flex flex-wrap gap-2">
                                {[['all', '🌍 Tutto'], ['italia', '🇮🇹 Italia'], ['estero', '✈️ Estero']].map(([id, lab]) => (
                                    <button key={id} type="button" onClick={() => setF({ area: id })} className={`px-3 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer ${flt.area === id ? 'bg-slate-950 text-white border-slate-950' : 'bg-white border-slate-300'}`}>{lab}</button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className="text-xs font-bold text-slate-500 mb-1.5 flex flex-wrap items-center gap-2">
                                Interessi
                                <span className="font-semibold">• mostra mete con</span>
                                {[['any', 'almeno uno'], ['all', 'tutti']].map(([id, lab]) => (
                                    <button key={id} type="button" onClick={() => setF({ match: id })} className={`px-2 py-0.5 rounded-full border cursor-pointer ${flt.match === id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-300'}`}>{lab}</button>
                                ))}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {meta.filters.interests.map((i) => (
                                    <button key={i.id} type="button" onClick={() => toggleInterest(i.id)} className={`px-3 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer transition ${flt.interests.includes(i.id) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white border-slate-300 hover:border-indigo-400'}`}>{i.emoji} {i.label}</button>
                                ))}
                            </div>
                        </div>
                        {meta.filters.zones && (
                            <div>
                                <div className="text-xs font-bold text-slate-500 mb-1.5">Zona</div>
                                <div className="flex flex-wrap gap-2">
                                    {[{ id: 'all', label: 'Tutte' }, ...meta.filters.zones].map((z) => (
                                        <button key={z.id} type="button" onClick={() => setF({ zone: z.id })} className={`px-3 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer ${flt.zone === z.id ? 'bg-slate-950 text-white border-slate-950' : 'bg-white border-slate-300'}`}>{z.label}</button>
                                    ))}
                                </div>
                            </div>
                        )}
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                            <label className="flex flex-col gap-1 font-semibold text-slate-600">Clima ad agosto
                                <select value={flt.climate} onChange={(e) => setF({ climate: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-bold">
                                    <option value="all">Qualsiasi</option>
                                    {meta.filters.climates.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                                </select>
                            </label>
                            <label className="flex flex-col gap-1 font-semibold text-slate-600">Come si arriva
                                <select value={flt.mode} onChange={(e) => setF({ mode: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-bold">
                                    <option value="all">Qualsiasi</option>
                                    {meta.filters.modes.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                                </select>
                            </label>
                            <label className="flex flex-col gap-1 font-semibold text-slate-600">Budget massimo: {flt.maxPP ? eur(flt.maxPP) + '/persona' : 'nessun limite'}
                                <input type="range" min="0" max={maxPrice} step="50" value={flt.maxPP} onChange={(e) => setF({ maxPP: Number(e.target.value) })} />
                            </label>
                            <label className="flex flex-col gap-1 font-semibold text-slate-600">Ordina per
                                <select value={flt.sort} onChange={(e) => setF({ sort: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-sm font-bold">
                                    <option value="costo">Costo (dal più basso)</option>
                                    <option value="match">Corrispondenza interessi</option>
                                </select>
                            </label>
                        </div>
                        <div className="text-xs font-bold text-slate-600">{summaries.length} mete su {destinations.length} corrispondono ai filtri.</div>
                    </section>
                )}

                {/* CONFRONTO */}
                <section id="confronto" className="space-y-4 scroll-mt-20">
                    <h2 className="text-2xl font-extrabold flex items-center gap-2"><Wallet className="w-6 h-6 text-indigo-600" /> Confronto mete: costo totale a persona</h2>
                    <p className="text-sm text-slate-600">
                        Totale = trasporto + alloggio + cibo + spese in loco + extra, con le opzioni più economiche di ogni meta (clicca per aprire i dettagli). Linea rossa = budget {eur(budget)}/persona.
                    </p>
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-md divide-y divide-slate-100">
                        {summaries.length === 0 && <div className="p-6 text-sm text-slate-500">Nessuna meta con questi filtri: allarga i filtri o alza il budget.</div>}
                        {summaries.map((s, i) => (
                            <button
                                key={s.d.id}
                                type="button"
                                onClick={() => {
                                    chooseDest(s.d.id);
                                    document.getElementById('dettaglio')?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className={`w-full text-left p-3 sm:p-4 flex flex-col gap-2 cursor-pointer hover:bg-indigo-50/60 transition ${
                                    s.d.id === active.id ? 'bg-indigo-50' : ''
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="font-extrabold text-sm sm:text-base">
                                        <span className="text-indigo-600">#{i + 1}</span> {s.d.flag} {s.d.name}{' '}
                                        <span className="font-medium text-slate-500 text-xs">{s.d.country}</span>
                                        {i === 0 && <span className="ml-2 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px]">Più economica</span>}
                                    </div>
                                    <div className="font-black text-lg text-indigo-700">{eur(s.q.perPerson)}</div>
                                </div>
                                <div className="relative h-3 rounded-full bg-slate-100 overflow-hidden">
                                    <div className="h-full bg-linear-to-r from-indigo-500 to-cyan-400" style={{ width: `${(s.q.perPerson / maxPP) * 100}%` }} />
                                    <div className="absolute top-0 bottom-0 w-0.5 bg-red-500" style={{ left: `${(budget / maxPP) * 100}%` }} />
                                </div>
                                {meta.filters && <div className="flex flex-wrap gap-1">{(s.d.interests || []).map((t) => <span key={t} className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${flt.interests.includes(t) ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{meta.filters.interests.find((x) => x.id === t)?.label || t}</span>)}</div>}
                                <div className="text-[11px] text-slate-500">
                                    {!meta.noTransport && <>{s.q.transport.label} {eur(s.q.transport.perPerson)} • </>}alloggio {eur(s.q.stayTot / meta.guests)} • cibo {eur(s.q.foodTot / meta.guests)}
                                    {s.d.estimateOnly && ' • ⚠️ dati in parte stimati'}
                                </div>
                            </button>
                        ))}
                    </div>
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                        <b>Raccomandazione:</b> {meta.recommendation}
                    </div>
                </section>

                {/* DETTAGLIO */}
                <section id="dettaglio" className="space-y-4 scroll-mt-20">
                    <div className="flex flex-wrap gap-2">
                        {summaries.map((x) => x.d).map((d) => (
                            <button
                                key={d.id}
                                type="button"
                                onClick={() => chooseDest(d.id)}
                                className={`px-3 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer transition ${
                                    d.id === active.id ? 'bg-slate-950 text-white border-slate-950' : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-400'
                                }`}
                            >
                                {d.flag} {d.name}
                            </button>
                        ))}
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-5 sm:p-6 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h2 className="text-2xl sm:text-3xl font-black">{active.flag} {active.name} <span className="text-base font-semibold text-slate-500">{active.country}</span></h2>
                                <p className="text-sm text-slate-600 mt-1">{active.why}</p>
                                <div className="flex flex-wrap gap-2 mt-2 text-[11px] font-bold">
                                    {active.vibe && <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800">{active.vibe}</span>}
                                    {active.driveHours ? <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">🚗 ~{active.driveHours}h da Napoli</span> : null}
                                    {active.carNeeded && !active.driveHours && <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">🚗 auto utile/necessaria</span>}
                                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">posizione #{rank} su {destinations.length} per costo</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-3xl font-black text-indigo-700">{eur(q.perPerson)}</div>
                                <div className="text-[11px] text-slate-500">a persona, tutto incluso</div>
                            </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4 pt-2">
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                                <div className="font-extrabold text-emerald-800 text-sm flex items-center gap-1.5 mb-1"><ThumbsUp className="w-4 h-4" /> Pro</div>
                                <ul className="list-disc pl-5 text-xs text-emerald-950 space-y-0.5">{active.pros.map((p) => <li key={p}>{p}</li>)}</ul>
                            </div>
                            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3">
                                <div className="font-extrabold text-rose-800 text-sm flex items-center gap-1.5 mb-1"><ThumbsDown className="w-4 h-4" /> Contro</div>
                                <ul className="list-disc pl-5 text-xs text-rose-950 space-y-0.5">{active.cons.map((p) => <li key={p}>{p}</li>)}</ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* TRASPORTO */}
                {!meta.noTransport && <section id="trasporto" className="space-y-4 scroll-mt-20">
                    <h2 className="text-2xl font-extrabold flex items-center gap-2"><Plane className="w-6 h-6 text-indigo-600" /> {meta.transportTitle}</h2>
                    <p className="text-xs text-slate-500">{meta.transportNote}</p>
                    {active.originCosts && (
                        <div className="rounded-2xl border border-indigo-200 bg-white p-4 space-y-3">
                            <div className="text-sm font-extrabold text-indigo-900">Quanti partono da ciascuna zona? (modificabile)</div>
                            <div className="grid sm:grid-cols-3 gap-3">
                                {meta.origins.map((o) => {
                                    const c = active.originCosts[o.id] || {};
                                    return (
                                        <div key={o.id} className="rounded-xl border border-slate-200 p-3 bg-slate-50">
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="font-extrabold text-sm">{o.label}</div>
                                                <input type="number" min="0" max={meta.guests} value={origCounts[o.id] ?? o.count} onChange={(e) => setOrigCounts((s) => ({ ...s, [o.id]: Number(e.target.value) || 0 }))} className="w-14 rounded-lg border border-indigo-300 bg-white px-2 py-1 text-sm font-bold" />
                                            </div>
                                            <div className="text-2xl font-black text-indigo-700 mt-1">{eur(c.perPerson || 0)}</div>
                                            <div className="text-[10px] text-slate-500">a persona A/R • {c.time}</div>
                                            <div className="mt-1"><Badge ok={!c.estimate}>{c.estimate ? 'Stima' : 'Verificato'}</Badge></div>
                                            {c.source && <div className="text-[10px] text-slate-400 mt-1">{c.source}</div>}
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="text-xs text-slate-600">Media pesata sul gruppo: <b>{eur(q.transport.perPerson)}</b> a persona.</div>
                        </div>
                    )}
                    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {(active.transport || []).map((t) => {
                            const on = q.transport.id === t.id;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setSel({ transportId: t.id })}
                                    className={`text-left rounded-2xl border-2 p-4 bg-white shadow-sm transition cursor-pointer ${on ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-slate-200 hover:border-indigo-300'}`}
                                >
                                    <div className="flex justify-between gap-2">
                                        <div className="font-extrabold text-sm">{t.label}</div>
                                        {on && <Check className="w-5 h-5 text-indigo-600 stroke-3" />}
                                    </div>
                                    <div className="text-xs text-slate-600 mt-1">{t.detail}</div>
                                    <div className="mt-3 flex items-end justify-between">
                                        <div>
                                            <div className="text-2xl font-black text-indigo-700">{eur(t.perPerson)}</div>
                                            <div className="text-[10px] text-slate-500">a persona A/R • {eur(t.perPerson * meta.guests)} per {meta.guests}</div>
                                        </div>
                                        <Badge ok={!t.estimate}>{t.estimate ? 'Stima' : 'Verificato'}</Badge>
                                    </div>
                                    {t.source && <div className="text-[10px] text-slate-400 mt-2">{t.source}</div>}
                                    {t.url && (
                                        <a href={t.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 mt-1">
                                            Controlla prezzo <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                    {active.transferNote && <p className="text-xs text-slate-600 bg-white rounded-xl border border-slate-200 p-3"><MapPin className="inline w-3.5 h-3.5 mr-1" />{active.transferNote}</p>}
                </section>}

                {/* ALLOGGI */}
                <section id="alloggi" className="space-y-4 scroll-mt-20">
                    <h2 className="text-2xl font-extrabold flex items-center gap-2"><Bed className="w-6 h-6 text-indigo-600" /> Alloggi per {meta.guests} persone ({nights} notti)</h2>
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
                        <div className="font-extrabold flex items-center gap-2 mb-1"><ShieldCheck className="w-4 h-4 text-emerald-700" /> Come sono stati scelti</div>
                        {meta.stayCriteria}
                    </div>
                    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {active.stays.map((s) => {
                            const on = q.stay.id === s.id;
                            const tot = stayTotal(s, nights);
                            return (
                                <div
                                    key={s.id}
                                    onClick={() => setSel({ stayId: s.id })}
                                    className={`rounded-2xl border-2 p-4 bg-white shadow-sm transition cursor-pointer ${on ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-slate-200 hover:border-indigo-300'}`}
                                >
                                    <div className="flex justify-between gap-2">
                                        <div>
                                            <div className="font-extrabold text-sm leading-snug">{s.name}</div>
                                            <div className="text-[11px] text-slate-500">{s.type}</div>
                                        </div>
                                        {on && <Check className="w-5 h-5 text-indigo-600 stroke-3 shrink-0" />}
                                    </div>
                                    {s.rating && (
                                        <div className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 mt-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {s.rating}/10</div>
                                    )}
                                    <div className="mt-3 flex items-end justify-between">
                                        <div>
                                            <div className="text-2xl font-black text-indigo-700">{eur(tot)}</div>
                                            <div className="text-[10px] text-slate-500">totale • {eur(tot / meta.guests)} a persona</div>
                                        </div>
                                        <Badge ok={!s.estimate}>{s.estimate ? 'Stima' : 'Booking verificato'}</Badge>
                                    </div>
                                    <div className="text-[11px] text-slate-600 mt-2">Cancellazione: {s.cancellation}</div>
                                    <a href={s.url || bookingSearch(active)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 mt-1">
                                        {s.url ? 'Apri su Booking.com' : 'Cerca su Booking.com'} <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            );
                        })}
                    </div>
                    {meta.nightsOptions && (
                        <div className="text-xs text-slate-600">
                            Durata: {meta.nightsOptions.map((n) => (
                                <button key={n} type="button" onClick={() => setNights(n)} className={`ml-2 px-3 py-1 rounded-full font-bold border cursor-pointer ${nights === n ? 'bg-slate-950 text-white' : 'bg-white'}`}>{n} notti</button>
                            ))}
                            <span className="ml-2">(il prezzo alloggio con meno notti è proporzionale: stima)</span>
                        </div>
                    )}
                </section>

                {/* COSA VEDERE */}
                <section id="cosa-vedere" className="space-y-4 scroll-mt-20">
                    <h2 className="text-2xl font-extrabold flex items-center gap-2"><Compass className="w-6 h-6 text-indigo-600" /> Cosa vedere a {active.name}</h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {active.highlights.map((h) => (
                            <div key={h} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex gap-3">
                                <MapPin className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                                <div className="text-sm font-bold">{h}</div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* ITINERARIO */}
                <section id="itinerario" className="space-y-4 scroll-mt-20">
                    <h2 className="text-2xl font-extrabold flex items-center gap-2"><Calendar className="w-6 h-6 text-indigo-600" /> Itinerario: {active.name}</h2>
                    {meta.itineraryNote && <p className="text-xs text-slate-500">{meta.itineraryNote}</p>}
                    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {active.itinerary.map((day) => (
                            <div key={day.title} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                                <div className="bg-slate-950 text-white px-4 py-2 text-sm font-extrabold">{day.title}</div>
                                <ul className="p-4 space-y-2 text-xs text-slate-700">
                                    {day.steps.map((st) => (
                                        <li key={st} className="flex gap-2"><span className="text-indigo-500">•</span><span>{st}</span></li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </section>

                {/* PREVENTIVO */}
                <section id="preventivo" className="scroll-mt-20 rounded-3xl overflow-hidden shadow-2xl border border-slate-800 bg-white">
                    <div className="bg-linear-to-r from-slate-950 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <div className="text-xs font-extrabold text-cyan-300 uppercase tracking-wider">Preventivo su misura</div>
                            <h2 className="text-2xl sm:text-3xl font-black">{active.flag} {active.name} • {meta.guests} persone</h2>
                            <p className="text-xs text-blue-200 mt-1">{meta.datesLabel} • {nights} notti • da {meta.departure}</p>
                        </div>
                        <div className="flex gap-2">
                            <button type="button" onClick={copyQuote} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs sm:text-sm font-extrabold cursor-pointer">
                                {copied ? <><Check className="w-4 h-4 stroke-3" /> Copiato per WhatsApp!</> : <><Copy className="w-4 h-4" /> Copia preventivo per WhatsApp</>}
                            </button>
                            <button type="button" onClick={resetAll} className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"><RotateCcw className="w-4 h-4" /> Reset</button>
                        </div>
                    </div>
                    <div className="p-6 sm:p-8 grid lg:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3 text-xs">
                                <div className="text-sm font-extrabold text-indigo-900">Componi il preventivo</div>
                                <label className="flex flex-col gap-1 font-semibold text-slate-600">Meta
                                    <select value={active.id} onChange={(e) => chooseDest(e.target.value)} className="rounded-lg border border-indigo-300 bg-white px-2 py-2 text-sm font-bold">
                                        {summaries.map((s) => <option key={s.d.id} value={s.d.id}>{s.d.name} • {eur(s.q.perPerson)}/p</option>)}
                                    </select>
                                </label>
                                {!active.originCosts && !meta.noTransport && <label className="flex flex-col gap-1 font-semibold text-slate-600">Trasporto
                                    <select value={q.transport.id} onChange={(e) => setSel({ transportId: e.target.value })} className="rounded-lg border border-indigo-300 bg-white px-2 py-2 text-sm font-bold">
                                        {active.transport.map((t) => <option key={t.id} value={t.id}>{t.label} • {eur(t.perPerson)}/p</option>)}
                                    </select>
                                </label>}
                                <label className="flex flex-col gap-1 font-semibold text-slate-600">Alloggio
                                    <select value={q.stay.id} onChange={(e) => setSel({ stayId: e.target.value })} className="rounded-lg border border-indigo-300 bg-white px-2 py-2 text-sm font-bold">
                                        {active.stays.map((s) => <option key={s.id} value={s.id}>{s.name} • {eur(stayTotal(s, nights) / meta.guests)}/p</option>)}
                                    </select>
                                </label>
                                <div className="grid grid-cols-3 gap-3">
                                    <label className="flex flex-col gap-1 font-semibold text-slate-600">Cibo €/giorno/p
                                        <input type="number" min="0" value={activeD.foodPerDay} onChange={(e) => setFoodOverride((f) => ({ ...f, [active.id]: Number(e.target.value) || 0 }))} className="rounded-lg border border-indigo-300 bg-white px-2 py-2 text-sm font-bold" />
                                    </label>
                                    <label className="flex flex-col gap-1 font-semibold text-slate-600">Extra €/p
                                        <input type="number" min="0" value={extraPerPerson} onChange={(e) => setExtraPerPerson(Number(e.target.value) || 0)} className="rounded-lg border border-indigo-300 bg-white px-2 py-2 text-sm font-bold" />
                                    </label>
                                    <label className="flex flex-col gap-1 font-semibold text-slate-600">Budget €/p
                                        <input type="number" min="0" value={budget} onChange={(e) => setBudget(Number(e.target.value) || 0)} className="rounded-lg border border-indigo-300 bg-white px-2 py-2 text-sm font-bold" />
                                    </label>
                                </div>
                            </div>
                            <p className="text-[11px] text-slate-500">{meta.priceSources} Le voci "stima" vanno ricontrollate prima di prenotare.</p>
                        </div>
                        <div className="space-y-3">
                            <table className="w-full text-sm">
                                <tbody className="divide-y divide-slate-100">
                                    {[
                                        meta.noTransport ? null : ['✈️', q.transport.label, q.transportTot],
                                        ['🏠', `${q.stay.name} (${nights} notti)`, q.stayTot],
                                        ['🍝', `Cibo e spese (${q.days} giorni × ${activeD.foodPerDay}€)`, q.foodTot],
                                        q.localTot ? ['🚌', 'Trasporti in loco', q.localTot] : null,
                                        q.extraTot ? ['🎟️', 'Extra e attività', q.extraTot] : null
                                    ].filter(Boolean).map(([ic, lab, v]) => (
                                        <tr key={lab}>
                                            <td className="py-2 pr-2">{ic} {lab}</td>
                                            <td className="py-2 text-right font-bold">{eur(v)}</td>
                                            <td className="py-2 pl-3 text-right text-xs text-slate-500">{eur(v / meta.guests)}/p</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className={`rounded-2xl p-5 text-white ${overBudget ? 'bg-rose-600' : 'bg-emerald-600'}`}>
                                <div className="text-xs font-bold opacity-90">Totale per {meta.guests} persone</div>
                                <div className="text-3xl font-black">{eur(q.total)}</div>
                                <div className="text-lg font-extrabold">{eur(q.perPerson)} a persona</div>
                                <div className="text-xs mt-1">
                                    {overBudget ? `Sopra il budget di ${eur(q.perPerson - budget)} a persona` : `Dentro il budget: restano ${eur(budget - q.perPerson)} a persona`}
                                </div>
                            </div>
                            <p className="text-[11px] text-slate-500 flex gap-1"><Utensils className="w-3.5 h-3.5 shrink-0" /> {active.foodNote}</p>
                        </div>
                    </div>
                </section>

                <footer className="text-center text-[11px] text-slate-500">{meta.footer}</footer>
            </main>
        </div>
    );
}
