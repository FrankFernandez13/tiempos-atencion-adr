// Pestaña "Criterio y Hallazgos": gráficos que faltaban en el tablero, con el mismo estilo y el mismo filtro de centro.
// Datos: datos_complemento.js y datos_resumen.js (generados por python/15_tablero_wilver_corregido.py).
document.addEventListener('DOMContentLoaded', () => {
    const COL = { teal: '#1F7A9C', orange: '#F47B00', terra: '#9E472A', red: '#b31b2c', gray: '#94A3B8', light: '#E2E8F0', ink: '#1e293b', sand: '#E8C9A0', blue: '#2563eb' };
    const COL_CEN = { 'SANTO DOMINGO': '#1F7A9C', 'SANTIAGO': '#F47B00', 'AZUA': '#9E472A' };
    const CENTROS = ['SANTO DOMINGO', 'SANTIAGO', 'AZUA'];
    const fmt = (x, d = 0) => x == null || Number.isNaN(x) ? '—' : Number(x).toLocaleString('es-DO', { minimumFractionDigits: d, maximumFractionDigits: d });
    const filtro = document.getElementById('filter-centro');
    const tt = document.getElementById('extra-tooltip');
    const nombreCentro = (k) => k === 'ALL' ? 'Todos los Centros' : k;
    const estado = { unidad: 'Localidad|Edificio 1-A', tramo: 'Tiempo total' };

    // ---------- tooltip con el mismo formato del tablero ----------
    const ubicar = (e) => { const r = tt.getBoundingClientRect(); let l = e.clientX + 16, tp = e.clientY - r.height / 2;
        if (l + r.width > window.innerWidth - 12) l = e.clientX - r.width - 16; tp = Math.max(12, Math.min(tp, window.innerHeight - r.height - 12));
        tt.style.left = `${l}px`; tt.style.top = `${tp}px`; };
    const mostrar = (e, d) => {
        const filas = d.rows.map(r => `<div class="tt-row"><span class="tt-label">${r.color ? `<span class="legend-dot" style="background:${r.color}"></span>` : ''}<span>${r.label}</span></span><span class="tt-val">${r.value}</span></div>`).join('');
        const total = d.totalLabel ? `<div class="tt-dashed-divider"></div><div class="tt-total-row"><span>${d.totalLabel}</span><span>${d.totalVal}</span></div>` : '';
        tt.innerHTML = `<div class="tt-title">${d.title}</div><div class="tt-subtitle">${d.subtitle || ''}</div><div class="tt-divider"></div>${filas}${total}`;
        tt.classList.add('visible'); tt.setAttribute('aria-hidden', 'false'); ubicar(e); };
    const ocultar = () => { tt.classList.remove('visible'); tt.setAttribute('aria-hidden', 'true'); };
    const conTip = (root, sel, datos) => root.querySelectorAll(sel).forEach(el => {
        el.addEventListener('mouseenter', (e) => mostrar(e, datos(el))); el.addEventListener('mousemove', ubicar); el.addEventListener('mouseleave', ocultar); });
    const pills = (centroKey) => document.querySelectorAll('.hz-centro-pill').forEach(p => { p.textContent = nombreCentro(centroKey); });

    // ---------- tarjetas ----------
    function kpis(c) {
        const rel = DF_EPISODIOS.filter(e => e.relevante && (c === 'ALL' || e.centro === c)).length;
        const tot = DF_EPISODIOS.filter(e => c === 'ALL' || e.centro === c).length;
        const r = DF_RESUMEN[c], ant = DF_ANTICIPACION.find(a => a.centro === c && a.anticipacion === 'Más de 60');
        document.getElementById('hz-kpi-relevantes').textContent = fmt(rel);
        document.getElementById('hz-kpi-detectados').textContent = fmt(tot);
        document.getElementById('hz-kpi-inasistencia').textContent = `${fmt(r.pctInasistenciaVigentes, 1)}%`;
        document.getElementById('hz-kpi-ant60').textContent = ant ? `${fmt(ant.pct, 1)}%` : '—';
    }

    // ---------- tablas de cuellos de botella ----------
    const TRAMOS = ['Espera en seguro', 'Tiempo total', 'Espera desde la llegada', 'Espera desde la hora citada', 'Espera del profesional', 'Espera en caja'];
    function tablas(c) {
        const rel = DF_EPISODIOS.filter(e => e.relevante);
        let h = '<table class="hz-tabla"><thead><tr><th>Tramo</th>' + CENTROS.map(x => `<th class="num">${x}</th>`).join('') + '<th class="num">Total</th></tr></thead><tbody>';
        TRAMOS.forEach(t => { const f = CENTROS.map(x => rel.filter(e => e.tramo === t && e.centro === x).length);
            h += `<tr><td>${t}</td>${f.map((n, i) => `<td class="num${c !== 'ALL' && CENTROS[i] !== c ? ' apagado' : ''}">${n}</td>`).join('')}<td class="num"><b>${f.reduce((a, b) => a + b, 0)}</b></td></tr>`; });
        const tot = CENTROS.map(x => rel.filter(e => e.centro === x).length);
        h += `<tr class="total"><td>Total</td>${tot.map(n => `<td class="num">${n}</td>`).join('')}<td class="num">${rel.length}</td></tr></tbody></table>`;
        document.getElementById('hz-tabla-comparacion').innerHTML = h;
        const eps = DF_EPISODIOS.filter(e => c === 'ALL' || e.centro === c).sort((a, b) => a.inicio.localeCompare(b.inicio));
        let h2 = '<table class="hz-tabla"><thead><tr><th>Centro</th><th>Localidad</th><th>Tramo</th><th>Inicio</th><th>Fin</th><th class="num">Semanas</th><th class="num">Cerca (min)</th><th class="num">P90 máx. (min)</th><th>Relevancia</th></tr></thead><tbody>';
        eps.forEach(e => { h2 += `<tr><td>${e.centro}</td><td>${e.localidad}</td><td>${e.tramo}</td><td>${e.inicio}</td><td>${e.fin}</td><td class="num">${e.semanas}</td><td class="num">${fmt(e.cerca, 1)}</td><td class="num">${fmt(e.p90_max, 1)}</td><td><span class="hz-chip ${e.relevante ? 'si' : 'no'}">${e.relevante ? 'Relevante' : 'Menor de 15 min'}</span></td></tr>`; });
        if (!eps.length) h2 += '<tr><td colspan="9">Este centro no tiene episodios con el criterio adoptado.</td></tr>';
        document.getElementById('hz-tabla-episodios').innerHTML = h2 + '</tbody></table>';
        let h3 = '<table class="hz-tabla"><thead><tr><th>Factor del RIC</th><th class="num">Semanas seguidas</th><th class="num">Falsas alarmas (año de referencia)</th><th class="num">Episodios</th><th class="num">Relevantes</th></tr></thead><tbody>';
        DF_SENSIBILIDAD.forEach(s => { const ad = s.factor === 1.5 && s.semanas === 3; h3 += `<tr${ad ? ' class="total"' : ''}><td>${fmt(s.factor, 1)}${ad ? ' (adoptado)' : ''}</td><td class="num">${s.semanas}</td><td class="num">${s.falsas_alarmas}</td><td class="num">${s.episodios}</td><td class="num">${s.relevantes}</td></tr>`; });
        document.getElementById('hz-tabla-sensibilidad').innerHTML = h3 + '</tbody></table>';
    }

    // ---------- P90 semanal frente a la cerca de Tukey ----------
    const selUnidad = document.getElementById('hz-sel-unidad'), selTramo = document.getElementById('hz-sel-tramo');
    function selectores(c) {
        const locs = [...new Set(DF_SERIE.filter(r => r.nivel === 'Localidad').map(r => r.localidad))].filter(l => c === 'ALL' || DF_LOCALIDADES.some(x => x.localidad === l && x.centro === c)).sort();
        const cens = c === 'ALL' ? CENTROS : [c];
        selUnidad.innerHTML = `<optgroup label="Centro completo">${cens.map(x => `<option value="Centro|${x}">${x} (centro)</option>`).join('')}</optgroup><optgroup label="Localidad">${locs.map(l => `<option value="Localidad|${l}">${l}</option>`).join('')}</optgroup>`;
        if (![...selUnidad.options].some(o => o.value === estado.unidad)) estado.unidad = locs.length ? `Localidad|${locs[0]}` : `Centro|${cens[0]}`;
        selUnidad.value = estado.unidad;
        selTramo.innerHTML = [...new Set(DF_SERIE.map(r => r.tramo))].map(t => `<option>${t}</option>`).join('');
        selTramo.value = estado.tramo;
    }
    selUnidad.addEventListener('change', () => { estado.unidad = selUnidad.value; serie(); });
    selTramo.addEventListener('change', () => { estado.tramo = selTramo.value; serie(); });
    function serie() {
        const [nivel, unidad] = estado.unidad.split('|'), tramo = estado.tramo, box = document.getElementById('hz-serie');
        const f = DF_SERIE.filter(r => r.nivel === nivel && r.localidad === unidad && r.tramo === tramo).sort((a, b) => a.semana.localeCompare(b.semana));
        if (!f.length) { box.innerHTML = '<p class="hz-vacio">Sin serie para esta combinación (menos de 30 visitas por semana).</p>'; return; }
        const W = 1000, H = 300, ml = 52, mr = 16, mt = 16, mb = 34, pw = W - ml - mr, ph = H - mt - mb, cerca = f[0].cerca;
        const ymax = Math.ceil(Math.max(cerca, ...f.map(r => r.p90)) * 1.12 / 20) * 20, x = (i) => ml + (i / (f.length - 1)) * pw, y = (v) => mt + ph - (v / ymax) * ph;
        let s = `<svg class="line-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="P90 semanal frente a la cerca de Tukey">`;
        for (let v = 0; v <= ymax; v += ymax > 200 ? 50 : 20) s += `<line x1="${ml}" x2="${W - mr}" y1="${y(v)}" y2="${y(v)}" stroke="#F1F5F9"/><text x="${ml - 8}" y="${y(v) + 4}" text-anchor="end" class="hz-eje">${v}</text>`;
        const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
        f.forEach((r, i) => { if (r.semana.slice(8, 10) <= '07' && ['01', '04', '07', '10'].includes(r.semana.slice(5, 7))) s += `<text x="${x(i)}" y="${H - 12}" text-anchor="middle" class="hz-eje">${MES[+r.semana.slice(5, 7) - 1]} ${r.semana.slice(2, 4)}</text>`; });
        const iA = f.findIndex(r => r.ventana === 'Análisis');
        if (iA > 0) s += `<rect x="${x(iA)}" y="${mt}" width="${W - mr - x(iA)}" height="${ph}" fill="#F8FAFC"/><text x="${x(iA) + 6}" y="${mt + 12}" class="hz-eje">Período de análisis</text><text x="${ml + 6}" y="${mt + 12}" class="hz-eje">Año de referencia</text>`;
        ['Referencia', 'Análisis'].forEach(vn => { const pts = f.map((r, i) => [r, i]).filter(([r]) => r.ventana === vn).map(([r, i]) => `${x(i).toFixed(1)},${y(r.p90).toFixed(1)}`).join(' ');
            s += `<polyline points="${pts}" fill="none" stroke="${vn === 'Análisis' ? COL.teal : '#B7C3C8'}" stroke-width="2.4"/>`; });
        s += `<line x1="${ml}" x2="${W - mr}" y1="${y(cerca)}" y2="${y(cerca)}" stroke="${COL.orange}" stroke-width="2" stroke-dasharray="7 5"/><text x="${W - mr - 4}" y="${y(cerca) - 6}" text-anchor="end" style="fill:#b45309;font-weight:700;font-size:12px">Cerca de Tukey: ${fmt(cerca, 1)} min</text>`;
        f.forEach((r, i) => { if (r.en_episodio) s += `<circle cx="${x(i)}" cy="${y(r.p90)}" r="4.5" fill="${COL.red}"/>`;
            s += `<rect class="hz-sem" data-i="${i}" x="${x(i) - pw / f.length / 2}" y="${mt}" width="${pw / f.length}" height="${ph}" fill="transparent"/>`; });
        box.innerHTML = s + '</svg>';
        conTip(box, '.hz-sem', (el) => { const r = f[+el.dataset.i];
            return { title: `Semana del ${r.semana.split('-').reverse().join('-')}`, subtitle: `${unidad} • ${tramo}`,
                rows: [{ color: r.ventana === 'Análisis' ? COL.teal : '#B7C3C8', label: 'Percentil 90', value: `${fmt(r.p90, 1)} min` }, { color: COL.orange, label: 'Cerca de Tukey', value: `${fmt(r.cerca, 1)} min` }, { label: 'Visitas medibles', value: fmt(r.n) }],
                totalLabel: 'Estado', totalVal: r.ventana === 'Referencia' ? 'Año de referencia' : (r.en_episodio ? 'En episodio' : (r.p90 > r.cerca ? 'Sobre la cerca' : 'Bajo la cerca')) }; });
    }

    // ---------- espera por localidad ----------
    function localidades(c) {
        const f = DF_LOCALIDADES.filter(r => c === 'ALL' || r.centro === c).sort((a, b) => a.mediana - b.mediana), box = document.getElementById('hz-localidades');
        const fila = 40, W = 1000, ml = 150, mr = 120, H = f.length * fila + 40, max = Math.ceil(Math.max(...f.map(r => r.p90)) * 1.05 / 50) * 50, x = (v) => ml + (v / max) * (W - ml - mr);
        let s = `<svg class="line-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Espera por localidad">`;
        for (let v = 0; v <= max; v += 50) s += `<line x1="${x(v)}" x2="${x(v)}" y1="6" y2="${H - 26}" stroke="#F1F5F9"/><text x="${x(v)}" y="${H - 8}" text-anchor="middle" class="hz-eje">${v}</text>`;
        f.forEach((r, i) => { const cy = 20 + i * fila;
            s += `<g class="hz-loc" data-i="${i}"><rect x="0" y="${cy - fila / 2}" width="${W}" height="${fila}" fill="transparent"/><text x="${ml - 12}" y="${cy + 4}" text-anchor="end" class="hz-et">${r.localidad}</text>
              <line x1="${x(r.mediana)}" x2="${x(r.p90)}" y1="${cy}" y2="${cy}" stroke="${COL.light}" stroke-width="4"/><circle cx="${x(r.mediana)}" cy="${cy}" r="8" fill="${COL.teal}"/><circle cx="${x(r.p90)}" cy="${cy}" r="8" fill="${COL.orange}"/>
              <text x="${x(r.p90) + 14}" y="${cy + 4}" class="hz-et">${fmt(r.mediana, 1)} · ${fmt(r.p90, 1)} min</text></g>`; });
        box.innerHTML = s + '</svg>';
        conTip(box, '.hz-loc', (el) => { const r = f[+el.dataset.i]; return { title: r.localidad, subtitle: `${r.centro} • Espera desde la llegada`,
            rows: [{ color: COL.teal, label: 'Mediana', value: `${fmt(r.mediana, 1)} min` }, { color: COL.orange, label: 'Percentil 90', value: `${fmt(r.p90, 1)} min` }, { label: 'Rango intercuartílico', value: `${fmt(r.ric, 1)} min` }],
            totalLabel: 'Visitas medibles', totalVal: fmt(r.visitas) }; });
    }

    // ---------- cómo terminaron las visitas ----------
    const CATS = [['totalAtendidas', 'Atendidas', COL.teal, '#fff'], ['totalInasistencias', 'Inasistencia', COL.orange, '#fff'], ['reemplazadas', 'Reemplazada el mismo día', COL.sand, COL.ink], ['repcan', 'Reprogramada o cancelada', COL.gray, '#fff'], ['sinAtencion', 'Llegó sin ser atendida', COL.red, '#fff']];
    function estados(c) {
        const cens = c === 'ALL' ? CENTROS : [c], box = document.getElementById('hz-estados');
        document.getElementById('hz-estados-leyenda').innerHTML = CATS.map(([, t, col]) => `<span class="cb-stage-leg-item"><span class="legend-dot" style="background:${col}"></span>${t}</span>`).join('');
        let h = '';
        cens.forEach(k => { const r = { ...DF_RESUMEN[k], repcan: DF_RESUMEN[k].reprogramadas + DF_RESUMEN[k].canceladas }, tot = r.visitasProgramadas;
            h += `<div class="cb-decomp-row hz-est" data-k="${k}"><div class="cb-decomp-label">${k}</div><div class="cb-decomp-track"><div class="cb-decomp-stack" style="width:89%">` +
              CATS.map(([key, , col, txt]) => { const p = r[key] / tot * 100; return p > 0 ? `<div class="cb-decomp-seg" style="width:${p}%;background:${col};color:${txt}">${p >= 5 ? fmt(p, 1) + '%' : ''}</div>` : ''; }).join('') +
              `</div><span class="cb-decomp-total">${fmt(tot)}</span></div></div>`; });
        box.innerHTML = h;
        conTip(box, '.hz-est', (el) => { const k = el.dataset.k, r = { ...DF_RESUMEN[k], repcan: DF_RESUMEN[k].reprogramadas + DF_RESUMEN[k].canceladas };
            return { title: k, subtitle: 'Estado final de las visitas programadas', rows: CATS.map(([key, t, col]) => ({ color: col, label: t, value: `${fmt(r[key])} (${fmt(r[key] / r.visitasProgramadas * 100, 1)}%)` })),
                totalLabel: 'Inasistencia (citas a su fecha)', totalVal: `${fmt(r.pctInasistenciaVigentes, 1)}%` }; });
    }

    // ---------- columnas genéricas ----------
    function columnas(box, datos, et, val, color, tip, sufijo = '%') {
        const W = 520, H = 250, mb = 40, mt = 18, max = Math.max(...datos.map(val)) * 1.18 || 1, bw = W / datos.length;
        let s = `<svg class="line-svg" viewBox="0 0 ${W} ${H}" role="img">`;
        datos.forEach((r, i) => { const h = (val(r) / max) * (H - mb - mt), x = i * bw + bw * 0.15, y = H - mb - h;
            s += `<rect class="hz-col" data-i="${i}" x="${x}" y="${y}" width="${bw * 0.7}" height="${h}" rx="5" fill="${color}"/><text x="${x + bw * 0.35}" y="${y - 6}" text-anchor="middle" class="hz-et">${fmt(val(r), 1)}${sufijo}</text><text x="${x + bw * 0.35}" y="${H - mb + 18}" text-anchor="middle" class="hz-eje">${et(r)}</text>`; });
        box.innerHTML = s + '</svg>'; conTip(box, '.hz-col', (el) => tip(datos[+el.dataset.i]));
    }
    function anticipacion(c) {
        const d = DF_ANTICIPACION.filter(r => r.centro === c);
        columnas(document.getElementById('hz-anticipacion'), d, r => r.anticipacion, r => r.pct, COL.red,
            r => ({ title: `${r.anticipacion} días`, subtitle: `${nombreCentro(c)} • Anticipación de la cita`, rows: [{ color: COL.red, label: 'Inasistencia', value: `${fmt(r.pct, 1)}%` }], totalLabel: 'Citas que llegaron a su fecha', totalVal: fmt(r.citas) }));
    }
    function siguiente() {
        columnas(document.getElementById('hz-siguiente'), DF_SIGUIENTE, r => `${fmt(r.espera_min)}–${fmt(r.espera_max)}`, r => r.inasistencia_siguiente, COL.orange,
            r => ({ title: r.quintil, subtitle: 'Todos los centros • Espera de la visita atendida', rows: [{ label: 'Espera', value: `${fmt(r.espera_min, 1)} a ${fmt(r.espera_max, 1)} min` }, { color: COL.orange, label: 'Faltó a la siguiente cita', value: `${fmt(r.inasistencia_siguiente, 1)}%` }], totalLabel: 'Pares de visitas', totalVal: fmt(r.visitas) }));
    }
    function spearman(c) {
        const f = DF_SPEARMAN.filter(r => c === 'ALL' || r.centro === c).sort((a, b) => b.rho - a.rho), box = document.getElementById('hz-spearman');
        const fila = 34, W = 1000, ml = 150, mr = 80, H = f.length * fila + 30, x = (v) => ml + ((v + 0.1) / 1.1) * (W - ml - mr);
        let s = `<svg class="line-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Correlación de Spearman"><line x1="${x(0)}" x2="${x(0)}" y1="4" y2="${H - 20}" stroke="#CBD5E1"/>`;
        [0, 0.25, 0.5, 0.75, 1].forEach(v => { s += `<text x="${x(v)}" y="${H - 4}" text-anchor="middle" class="hz-eje">${fmt(v, 2)}</text>`; });
        f.forEach((r, i) => { const y = 8 + i * fila, col = r.rho >= 0.5 ? COL.teal : (r.rho >= 0.2 ? '#5FA8C2' : COL.gray);
            s += `<g class="hz-sp" data-i="${i}"><text x="${ml - 12}" y="${y + 14}" text-anchor="end" class="hz-et">${r.localidad}</text><rect x="${Math.min(x(0), x(r.rho))}" y="${y}" width="${Math.max(2, Math.abs(x(r.rho) - x(0)))}" height="22" rx="4" fill="${col}"/><text x="${Math.max(x(0), x(r.rho)) + 8}" y="${y + 15}" class="hz-et">${fmt(r.rho, 3)}</text></g>`; });
        box.innerHTML = s + '</svg>';
        conTip(box, '.hz-sp', (el) => { const r = f[+el.dataset.i]; return { title: r.localidad, subtitle: `${r.centro} • Visitas del día frente a espera mediana`,
            rows: [{ color: COL.teal, label: 'Spearman (rho)', value: fmt(r.rho, 3) }, { label: 'Días analizados', value: fmt(r.dias) }], totalLabel: 'Significativa (p < 0,05)', totalVal: r.p_valor < 0.05 ? 'Sí' : 'No' }; });
    }

    function todo() {
        const c = filtro.value; ocultar(); pills(c); kpis(c); tablas(c); selectores(c); serie(); localidades(c); estados(c); anticipacion(c); siguiente(); spearman(c);
    }
    filtro.addEventListener('change', todo);
    document.getElementById('btn-reset-filters').addEventListener('click', () => setTimeout(todo, 0));
    todo();
});
