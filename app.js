/* ============================================================
   FINANZAS CL — App Logic
   ============================================================ */

// ---- THEME ----
function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

const ThemeManager = {
  init() {
    const saved = localStorage.getItem('finanzas-theme') || 'light';
    this._apply(saved, false);
    document.getElementById('theme-toggle').addEventListener('click', () => this.toggle());
  },
  toggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    this._apply(current === 'dark' ? 'light' : 'dark', true);
  },
  _apply(theme, rerender) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('finanzas-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#080c14' : '#f0f4f8';
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.innerHTML = theme === 'dark'
      ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    if (rerender) render();
  }
};

// ---- CONSTANTS ----
const CATEGORIAS_INGRESO = {
  empresa1: { label: 'Empresa 1',    color: '#00d4ff', icon: '🏢' },
  empresa2: { label: 'Empresa 2',    color: '#ce93d8', icon: '🏗️' },
  tag:       { label: 'TAG / Km',    color: '#ffd740', icon: '🚗' },
  otro:      { label: 'Otro',        color: '#78909c', icon: '💼' }
};

const CATEGORIAS_GASTO = {
  fijo:     { label: 'Fijo Mensual',      color: '#42a5f5', icon: '📋' },
  tarjeta:  { label: 'Tarjeta Crédito',   color: '#ff8a65', icon: '💳' },
  iva:      { label: 'IVA / Facturación', color: '#ef5350', icon: '📄' },
  otro:     { label: 'Otro',              color: '#78909c', icon: '📦' }
};

// ---- STATE ----
const state = {
  currentMonth: currentMonthKey(),
  currentView: 'dashboard'
};

// ---- UTILS ----
function currentMonthKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatCLP(amount) {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency', currency: 'CLP', minimumFractionDigits: 0
  }).format(Number(amount) || 0);
}

function formatMonthLabel(key) {
  const [y, m] = key.split('-');
  const names = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                 'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  return `${names[parseInt(m) - 1]} ${y}`;
}

function shortMonth(key) {
  return formatMonthLabel(key).split(' ')[0].slice(0, 3);
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ---- STORAGE ----
const S = {
  month(key) {
    try { return JSON.parse(localStorage.getItem(`fnz_${key}`)) || { ingresos: [], gastos: [] }; }
    catch { return { ingresos: [], gastos: [] }; }
  },
  saveMonth(key, data) { localStorage.setItem(`fnz_${key}`, JSON.stringify(data)); },
  config() {
    try { return JSON.parse(localStorage.getItem('fnz_config')) || { ingresosFijos: [], gastosFijos: [] }; }
    catch { return { ingresosFijos: [], gastosFijos: [] }; }
  },
  saveConfig(c) { localStorage.setItem('fnz_config', JSON.stringify(c)); },
  allMonthKeys() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('fnz_') && k !== 'fnz_config') keys.push(k.replace('fnz_', ''));
    }
    return keys.sort();
  }
};

// ---- DATA OPS ----
function addIngreso(item)       { const d = S.month(state.currentMonth); item.id = uid(); item.cobrado = false; d.ingresos.push(item); S.saveMonth(state.currentMonth, d); }
function updateIngreso(id, ch)  { const d = S.month(state.currentMonth); const i = d.ingresos.findIndex(x => x.id === id); if (i >= 0) d.ingresos[i] = { ...d.ingresos[i], ...ch }; S.saveMonth(state.currentMonth, d); }
function deleteIngreso(id)      { const d = S.month(state.currentMonth); d.ingresos = d.ingresos.filter(x => x.id !== id); S.saveMonth(state.currentMonth, d); }
function toggleCobrado(id)      { const d = S.month(state.currentMonth); const i = d.ingresos.find(x => x.id === id); if (i) i.cobrado = !i.cobrado; S.saveMonth(state.currentMonth, d); }

function addGasto(item)         { const d = S.month(state.currentMonth); item.id = uid(); item.pagado = false; d.gastos.push(item); S.saveMonth(state.currentMonth, d); }
function updateGasto(id, ch)    { const d = S.month(state.currentMonth); const i = d.gastos.findIndex(x => x.id === id); if (i >= 0) d.gastos[i] = { ...d.gastos[i], ...ch }; S.saveMonth(state.currentMonth, d); }
function deleteGasto(id)        { const d = S.month(state.currentMonth); d.gastos = d.gastos.filter(x => x.id !== id); S.saveMonth(state.currentMonth, d); }
function togglePagado(id)       { const d = S.month(state.currentMonth); const g = d.gastos.find(x => x.id === id); if (g) g.pagado = !g.pagado; S.saveMonth(state.currentMonth, d); }

function applyTemplates() {
  const cfg = S.config();
  const d   = S.month(state.currentMonth);
  cfg.ingresosFijos.forEach(t => {
    if (!d.ingresos.find(i => i.templateId === t.id)) {
      d.ingresos.push({ id: uid(), templateId: t.id, nombre: t.nombre, monto: t.monto, diaEstimado: t.diaEstimado, categoria: t.categoria, cobrado: false });
    }
  });
  cfg.gastosFijos.forEach(t => {
    if (!d.gastos.find(g => g.templateId === t.id)) {
      d.gastos.push({ id: uid(), templateId: t.id, nombre: t.nombre, monto: t.monto, diaVencimiento: t.diaPago, categoria: t.categoria, pagado: false });
    }
  });
  S.saveMonth(state.currentMonth, d);
}

// ---- MODAL ----
const Modal = {
  show(html) {
    document.getElementById('modal').innerHTML = html;
    document.getElementById('modal').classList.add('open');
    document.getElementById('modal-overlay').classList.add('open');
  },
  hide() {
    document.getElementById('modal').classList.remove('open');
    document.getElementById('modal-overlay').classList.remove('open');
  }
};

// ---- RENDER: DASHBOARD ----
function renderDashboard() {
  const d  = S.month(state.currentMonth);
  const ti = d.ingresos.reduce((s, i) => s + +i.monto, 0);
  const tg = d.gastos.reduce((s, g) => s + +g.monto, 0);
  const bal = ti - tg;
  const cob = d.ingresos.filter(i => i.cobrado).reduce((s, i) => s + +i.monto, 0);
  const pag = d.gastos.filter(g => g.pagado).reduce((s, g) => s + +g.monto, 0);
  const pct = ti > 0 ? Math.round((tg / ti) * 100) : 0;

  // Upcoming (next 10 days)
  const today = new Date(); today.setHours(0,0,0,0);
  const [yr, mo] = state.currentMonth.split('-').map(Number);
  const upcoming = d.gastos
    .filter(g => !g.pagado && g.diaVencimiento)
    .map(g => {
      const date = new Date(yr, mo - 1, +g.diaVencimiento);
      const diff = Math.round((date - today) / 86400000);
      return { ...g, diff };
    })
    .filter(g => g.diff >= 0 && g.diff <= 10)
    .sort((a, b) => a.diff - b.diff);

  return `
<div class="view-content">
  <div class="balance-hero ${bal >= 0 ? 'positive' : 'negative'}">
    <div class="balance-label">Balance — ${formatMonthLabel(state.currentMonth)}</div>
    <div class="balance-amount">${formatCLP(bal)}</div>
    <div class="balance-sub">${pct}% de ingresos comprometido en gastos</div>
  </div>

  <div class="stats-row">
    <div class="stat-card income">
      <div class="stat-label">Ingresos</div>
      <div class="stat-amount">${formatCLP(ti)}</div>
      <div class="stat-sub">Cobrado: ${formatCLP(cob)}</div>
    </div>
    <div class="stat-card expense">
      <div class="stat-label">Gastos</div>
      <div class="stat-amount">${formatCLP(tg)}</div>
      <div class="stat-sub">Pagado: ${formatCLP(pag)}</div>
    </div>
  </div>

  <div class="progress-section">
    <div class="progress-label"><span>Gastos vs Ingresos</span><span>${pct}%</span></div>
    <div class="progress-bar">
      <div class="progress-fill ${pct > 80 ? 'danger' : pct > 60 ? 'warning' : 'safe'}" style="width:${Math.min(pct, 100)}%"></div>
    </div>
  </div>

  ${upcoming.length ? `
  <div class="section-title">Próximos vencimientos</div>
  <div class="upcoming-list">
    ${upcoming.map(g => `
      <div class="upcoming-item ${g.diff <= 2 ? 'urgent' : ''}">
        <div class="upcoming-icon">${CATEGORIAS_GASTO[g.categoria]?.icon || '📦'}</div>
        <div class="upcoming-info">
          <div class="upcoming-name">${g.nombre}</div>
          <div class="upcoming-date">${g.diff === 0 ? 'Hoy' : g.diff === 1 ? 'Mañana' : `En ${g.diff} días`}</div>
        </div>
        <div class="upcoming-amount">${formatCLP(g.monto)}</div>
      </div>`).join('')}
  </div>` : ''}

  <div class="section-title">Distribución de gastos</div>
  <div class="chart-container"><canvas id="dash-chart"></canvas></div>

  <div class="quick-actions">
    <button class="btn-action income-btn"  onclick="navigate('ingresos')">+ Ingreso</button>
    <button class="btn-action expense-btn" onclick="navigate('gastos')">+ Gasto</button>
    <button class="btn-action template-btn" onclick="applyTplRefresh()">⚡ Plantillas</button>
  </div>
</div>`;
}

function applyTplRefresh() { applyTemplates(); render(); }

function initDashChart() {
  const canvas = document.getElementById('dash-chart');
  if (!canvas) return;
  const d = S.month(state.currentMonth);
  const totals = {};
  d.gastos.forEach(g => { totals[g.categoria] = (totals[g.categoria] || 0) + +g.monto; });
  const keys   = Object.keys(totals);
  if (!keys.length) { canvas.parentElement.innerHTML = '<div class="empty-chart">Sin gastos registrados</div>'; return; }
  const existing = Chart.getChart(canvas); if (existing) existing.destroy();
  new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: keys.map(k => CATEGORIAS_GASTO[k]?.label || k),
      datasets: [{ data: keys.map(k => totals[k]), backgroundColor: keys.map(k => CATEGORIAS_GASTO[k]?.color || '#78909c'), borderWidth: 0 }]
    },
    options: {
      responsive: true, maintainAspectRatio: true,
      plugins: { legend: { position: 'bottom', labels: { color: cssVar('--text-muted'), font: { family: 'Quantico', size: 11 }, boxWidth: 12 } } }
    }
  });
}

// ---- RENDER: INGRESOS ----
function renderIngresos() {
  const d  = S.month(state.currentMonth);
  const ti = d.ingresos.reduce((s, i) => s + +i.monto, 0);
  const cob = d.ingresos.filter(i => i.cobrado).reduce((s, i) => s + +i.monto, 0);
  return `
<div class="view-content">
  <div class="view-header">
    <div class="view-totals">
      <div class="total-main income-color">${formatCLP(ti)}</div>
      <div class="total-sub">Cobrado ${formatCLP(cob)} · Pendiente ${formatCLP(ti - cob)}</div>
    </div>
    <button class="btn-add" onclick="showFormIngreso(null)">+</button>
  </div>
  ${!d.ingresos.length ? `
  <div class="empty-state">
    <div class="empty-icon">↑</div>
    <div class="empty-text">Sin ingresos en este mes</div>
    <button class="btn-empty" onclick="showFormIngreso(null)">Agregar ingreso</button>
  </div>` : `
  <div class="items-list">
    ${d.ingresos.map(i => ingresoRow(i)).join('')}
  </div>`}
</div>`;
}

function ingresoRow(i) {
  const cat = CATEGORIAS_INGRESO[i.categoria] || CATEGORIAS_INGRESO.otro;
  return `
<div class="list-item ${i.cobrado ? 'done' : ''}">
  <div class="item-check ${i.cobrado ? 'checked' : ''}" onclick="toggleCobrado('${i.id}');render()"></div>
  <div class="item-cat-dot" style="background:${cat.color}"></div>
  <div class="item-info">
    <div class="item-name">${i.nombre}</div>
    <div class="item-meta">${cat.label}${i.diaEstimado ? ' · Día ' + i.diaEstimado : ''}</div>
  </div>
  <div class="item-amount income-color">${formatCLP(i.monto)}</div>
  <div class="item-actions">
    <button class="btn-icon" onclick="showFormIngreso('${i.id}')">✎</button>
    <button class="btn-icon danger" onclick="delIngreso('${i.id}')">✕</button>
  </div>
</div>`;
}

function showFormIngreso(id) {
  const d = S.month(state.currentMonth);
  const i = id ? d.ingresos.find(x => x.id === id) : null;
  Modal.show(`
<div class="modal-header">
  <div class="modal-title">${i ? 'Editar' : 'Nuevo'} Ingreso</div>
  <button class="modal-close" onclick="Modal.hide()">✕</button>
</div>
<div class="form-body">
  <div class="form-group"><label>Nombre</label>
    <input type="text" id="fi-nom" value="${i?.nombre || ''}" placeholder="ej: Sueldo Empresa 1"></div>
  <div class="form-group"><label>Monto (CLP)</label>
    <input type="number" id="fi-mon" value="${i?.monto || ''}" placeholder="0" inputmode="numeric"></div>
  <div class="form-group"><label>Categoría</label>
    <select id="fi-cat">
      ${Object.entries(CATEGORIAS_INGRESO).map(([k, v]) =>
        `<option value="${k}" ${i?.categoria === k ? 'selected' : ''}>${v.icon} ${v.label}</option>`).join('')}
    </select></div>
  <div class="form-group"><label>Día estimado cobro</label>
    <input type="number" id="fi-dia" min="1" max="31" value="${i?.diaEstimado || ''}" placeholder="ej: 23" inputmode="numeric"></div>
  <div class="form-actions">
    <button class="btn-cancel" onclick="Modal.hide()">Cancelar</button>
    <button class="btn-save" onclick="saveIngreso('${id || ''}')">Guardar</button>
  </div>
</div>`);
}

function saveIngreso(id) {
  const nom = document.getElementById('fi-nom').value.trim();
  const mon = document.getElementById('fi-mon').value;
  if (!nom || !mon) { alert('Completa nombre y monto'); return; }
  const item = { nombre: nom, monto: +mon, categoria: document.getElementById('fi-cat').value, diaEstimado: +document.getElementById('fi-dia').value || null };
  if (id) updateIngreso(id, item); else addIngreso(item);
  Modal.hide(); render();
}

function delIngreso(id) {
  const d = S.month(state.currentMonth);
  const item = d.ingresos.find(x => x.id === id);
  if (confirm(`¿Eliminar "${item?.nombre}"?`)) { deleteIngreso(id); render(); }
}

// ---- RENDER: GASTOS ----
function renderGastos() {
  const d  = S.month(state.currentMonth);
  const tg = d.gastos.reduce((s, g) => s + +g.monto, 0);
  const pag = d.gastos.filter(g => g.pagado).reduce((s, g) => s + +g.monto, 0);

  const grouped = {};
  d.gastos.forEach(g => { (grouped[g.categoria] = grouped[g.categoria] || []).push(g); });

  return `
<div class="view-content">
  <div class="view-header">
    <div class="view-totals">
      <div class="total-main expense-color">${formatCLP(tg)}</div>
      <div class="total-sub">Pagado ${formatCLP(pag)} · Pendiente ${formatCLP(tg - pag)}</div>
    </div>
    <button class="btn-add" onclick="showFormGasto(null)">+</button>
  </div>
  ${!d.gastos.length ? `
  <div class="empty-state">
    <div class="empty-icon">↓</div>
    <div class="empty-text">Sin gastos en este mes</div>
    <button class="btn-empty" onclick="showFormGasto(null)">Agregar gasto</button>
  </div>` :
  Object.entries(grouped).map(([cat, items]) => `
    <div class="section-title cat-title">
      ${CATEGORIAS_GASTO[cat]?.icon || '📦'} ${CATEGORIAS_GASTO[cat]?.label || cat}
      <span class="cat-total">${formatCLP(items.reduce((s, g) => s + +g.monto, 0))}</span>
    </div>
    <div class="items-list">${items.map(g => gastoRow(g)).join('')}</div>
  `).join('')}
</div>`;
}

function gastoRow(g) {
  const cat = CATEGORIAS_GASTO[g.categoria] || CATEGORIAS_GASTO.otro;
  return `
<div class="list-item ${g.pagado ? 'done' : ''}">
  <div class="item-check ${g.pagado ? 'checked' : ''}" onclick="togglePagado('${g.id}');render()"></div>
  <div class="item-cat-dot" style="background:${cat.color}"></div>
  <div class="item-info">
    <div class="item-name">${g.nombre}</div>
    <div class="item-meta">${g.diaVencimiento ? 'Vence día ' + g.diaVencimiento : 'Sin fecha'}${g.notas ? ' · ' + g.notas : ''}</div>
  </div>
  <div class="item-amount expense-color">${formatCLP(g.monto)}</div>
  <div class="item-actions">
    <button class="btn-icon" onclick="showFormGasto('${g.id}')">✎</button>
    <button class="btn-icon danger" onclick="delGasto('${g.id}')">✕</button>
  </div>
</div>`;
}

function showFormGasto(id) {
  const d = S.month(state.currentMonth);
  const g = id ? d.gastos.find(x => x.id === id) : null;
  Modal.show(`
<div class="modal-header">
  <div class="modal-title">${g ? 'Editar' : 'Nuevo'} Gasto</div>
  <button class="modal-close" onclick="Modal.hide()">✕</button>
</div>
<div class="form-body">
  <div class="form-group"><label>Nombre</label>
    <input type="text" id="fg-nom" value="${g?.nombre || ''}" placeholder="ej: Netflix"></div>
  <div class="form-group"><label>Monto (CLP)</label>
    <input type="number" id="fg-mon" value="${g?.monto || ''}" placeholder="0" inputmode="numeric"></div>
  <div class="form-group"><label>Categoría</label>
    <select id="fg-cat">
      ${Object.entries(CATEGORIAS_GASTO).map(([k, v]) =>
        `<option value="${k}" ${g?.categoria === k ? 'selected' : ''}>${v.icon} ${v.label}</option>`).join('')}
    </select></div>
  <div class="form-group"><label>Día de vencimiento</label>
    <input type="number" id="fg-dia" min="1" max="31" value="${g?.diaVencimiento || ''}" placeholder="ej: 10" inputmode="numeric"></div>
  <div class="form-group"><label>Notas (opcional)</label>
    <input type="text" id="fg-not" value="${g?.notas || ''}" placeholder="ej: Mínimo $30.000"></div>
  <div class="form-actions">
    <button class="btn-cancel" onclick="Modal.hide()">Cancelar</button>
    <button class="btn-save" onclick="saveGasto('${id || ''}')">Guardar</button>
  </div>
</div>`);
}

function saveGasto(id) {
  const nom = document.getElementById('fg-nom').value.trim();
  const mon = document.getElementById('fg-mon').value;
  if (!nom || !mon) { alert('Completa nombre y monto'); return; }
  const item = { nombre: nom, monto: +mon, categoria: document.getElementById('fg-cat').value, diaVencimiento: +document.getElementById('fg-dia').value || null, notas: document.getElementById('fg-not').value.trim() };
  if (id) updateGasto(id, item); else addGasto(item);
  Modal.hide(); render();
}

function delGasto(id) {
  const d = S.month(state.currentMonth);
  const item = d.gastos.find(x => x.id === id);
  if (confirm(`¿Eliminar "${item?.nombre}"?`)) { deleteGasto(id); render(); }
}

// ---- RENDER: PROYECCIÓN ----
function renderProyeccion() {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }

  const rows = months.map(m => {
    const d  = S.month(m);
    const ti = d.ingresos.reduce((s, i) => s + +i.monto, 0);
    const tg = d.gastos.reduce((s, g) => s + +g.monto, 0);
    return { m, ti, tg, bal: ti - tg };
  });

  const withData  = rows.filter(r => r.ti > 0 || r.tg > 0);
  const avgI = withData.length ? withData.reduce((s, r) => s + r.ti, 0) / withData.length : 0;
  const avgG = withData.length ? withData.reduce((s, r) => s + r.tg, 0) / withData.length : 0;
  const totalBal  = rows.reduce((s, r) => s + r.bal, 0);

  return `
<div class="view-content">
  <div class="section-title">Últimos 6 meses</div>
  <div class="chart-container tall"><canvas id="proy-chart"></canvas></div>

  <div class="proyeccion-stats">
    <div class="proy-stat">
      <div class="proy-label">Ingreso prom.</div>
      <div class="proy-value income-color">${formatCLP(avgI)}</div>
    </div>
    <div class="proy-stat">
      <div class="proy-label">Gasto prom.</div>
      <div class="proy-value expense-color">${formatCLP(avgG)}</div>
    </div>
    <div class="proy-stat">
      <div class="proy-label">Balance acum.</div>
      <div class="proy-value ${totalBal >= 0 ? 'income-color' : 'expense-color'}">${formatCLP(totalBal)}</div>
    </div>
  </div>

  <div class="section-title">Detalle mensual</div>
  <div class="months-table">
    <div class="table-header"><span>Mes</span><span>Ingresos</span><span>Gastos</span><span>Balance</span></div>
    ${rows.map(r => `
    <div class="table-row ${r.m === state.currentMonth ? 'current-month' : ''}">
      <span>${shortMonth(r.m)}</span>
      <span class="income-color">${r.ti ? formatCLP(r.ti) : '—'}</span>
      <span class="expense-color">${r.tg ? formatCLP(r.tg) : '—'}</span>
      <span class="${r.bal >= 0 ? 'income-color' : 'expense-color'}">${(r.ti || r.tg) ? formatCLP(r.bal) : '—'}</span>
    </div>`).join('')}
  </div>
</div>`;
}

function initProyChart() {
  const canvas = document.getElementById('proy-chart');
  if (!canvas) return;
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  const rows = months.map(m => {
    const d = S.month(m);
    return { label: shortMonth(m), ti: d.ingresos.reduce((s, i) => s + +i.monto, 0), tg: d.gastos.reduce((s, g) => s + +g.monto, 0) };
  });
  const ex = Chart.getChart(canvas); if (ex) ex.destroy();
  new Chart(canvas, {
    type: 'bar',
    data: {
      labels: rows.map(r => r.label),
      datasets: [
        { label: 'Ingresos', data: rows.map(r => r.ti), backgroundColor: '#00e676', borderRadius: 4 },
        { label: 'Gastos',   data: rows.map(r => r.tg), backgroundColor: '#ff5252', borderRadius: 4 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: true,
      plugins: {
        legend: { labels: { color: cssVar('--text-muted'), font: { family: 'Quantico', size: 11 }, boxWidth: 12 } },
        tooltip: { callbacks: { label: ctx => ` ${formatCLP(ctx.raw)}` } }
      },
      scales: {
        x: { ticks: { color: cssVar('--text-muted'), font: { size: 11 } }, grid: { color: cssVar('--border') } },
        y: { ticks: { color: cssVar('--text-muted'), font: { size: 10 }, callback: v => '$' + (v >= 1000000 ? (v/1000000).toFixed(1) + 'M' : (v/1000).toFixed(0) + 'k') }, grid: { color: cssVar('--border') } }
      }
    }
  });
}

// ---- RENDER: CONFIG ----
function renderConfig() {
  const cfg = S.config();
  return `
<div class="view-content">
  <div class="section-title">Plantillas de Ingresos
    <button class="btn-section-add" onclick="showFormIngresoFijo()">+</button>
  </div>
  <div class="items-list">
    ${!cfg.ingresosFijos.length ? '<div class="empty-msg">Sin plantillas — agrega ingresos recurrentes</div>' :
      cfg.ingresosFijos.map(t => `
      <div class="list-item">
        <div class="item-cat-dot" style="background:${CATEGORIAS_INGRESO[t.categoria]?.color || '#fff'}"></div>
        <div class="item-info">
          <div class="item-name">${t.nombre}</div>
          <div class="item-meta">${CATEGORIAS_INGRESO[t.categoria]?.label || ''} · Día ${t.diaEstimado || '?'}</div>
        </div>
        <div class="item-amount income-color">${formatCLP(t.monto)}</div>
        <div class="item-actions"><button class="btn-icon danger" onclick="delIngresoFijo('${t.id}')">✕</button></div>
      </div>`).join('')}
  </div>

  <div class="section-title" style="margin-top:20px">Plantillas de Gastos
    <button class="btn-section-add" onclick="showFormGastoFijo()">+</button>
  </div>
  <div class="items-list">
    ${!cfg.gastosFijos.length ? '<div class="empty-msg">Sin plantillas — agrega gastos recurrentes</div>' :
      cfg.gastosFijos.map(t => `
      <div class="list-item">
        <div class="item-cat-dot" style="background:${CATEGORIAS_GASTO[t.categoria]?.color || '#fff'}"></div>
        <div class="item-info">
          <div class="item-name">${t.nombre}</div>
          <div class="item-meta">${CATEGORIAS_GASTO[t.categoria]?.label || ''} · Día ${t.diaPago || '?'}</div>
        </div>
        <div class="item-amount expense-color">${formatCLP(t.monto)}</div>
        <div class="item-actions"><button class="btn-icon danger" onclick="delGastoFijo('${t.id}')">✕</button></div>
      </div>`).join('')}
  </div>

  <div class="section-title" style="margin-top:20px">Datos</div>
  <div class="config-actions">
    <button class="btn-config" onclick="exportData()">⬇ Exportar respaldo JSON</button>
    <button class="btn-config" onclick="document.getElementById('imp-file').click()">⬆ Importar desde JSON</button>
    <input type="file" id="imp-file" accept=".json" style="display:none" onchange="importData(this)">
    <button class="btn-config danger" onclick="clearAll()">🗑 Borrar todos los datos</button>
  </div>
</div>`;
}

function showFormIngresoFijo() {
  Modal.show(`
<div class="modal-header">
  <div class="modal-title">Plantilla Ingreso</div>
  <button class="modal-close" onclick="Modal.hide()">✕</button>
</div>
<div class="form-body">
  <div class="form-group"><label>Nombre</label><input type="text" id="ft-nom" placeholder="ej: Sueldo Empresa 1"></div>
  <div class="form-group"><label>Monto (CLP)</label><input type="number" id="ft-mon" placeholder="0" inputmode="numeric"></div>
  <div class="form-group"><label>Categoría</label><select id="ft-cat">
    ${Object.entries(CATEGORIAS_INGRESO).map(([k, v]) => `<option value="${k}">${v.icon} ${v.label}</option>`).join('')}
  </select></div>
  <div class="form-group"><label>Día estimado cobro</label><input type="number" id="ft-dia" min="1" max="31" placeholder="ej: 23" inputmode="numeric"></div>
  <div class="form-actions">
    <button class="btn-cancel" onclick="Modal.hide()">Cancelar</button>
    <button class="btn-save" onclick="saveIngresoFijo()">Agregar</button>
  </div>
</div>`);
}

function saveIngresoFijo() {
  const nom = document.getElementById('ft-nom').value.trim();
  const mon = document.getElementById('ft-mon').value;
  if (!nom || !mon) { alert('Completa nombre y monto'); return; }
  const cfg = S.config();
  cfg.ingresosFijos.push({ id: uid(), nombre: nom, monto: +mon, categoria: document.getElementById('ft-cat').value, diaEstimado: +document.getElementById('ft-dia').value || null });
  S.saveConfig(cfg); Modal.hide(); render();
}

function delIngresoFijo(id) {
  const cfg = S.config();
  cfg.ingresosFijos = cfg.ingresosFijos.filter(t => t.id !== id);
  S.saveConfig(cfg); render();
}

function showFormGastoFijo() {
  Modal.show(`
<div class="modal-header">
  <div class="modal-title">Plantilla Gasto</div>
  <button class="modal-close" onclick="Modal.hide()">✕</button>
</div>
<div class="form-body">
  <div class="form-group"><label>Nombre</label><input type="text" id="ft-nom" placeholder="ej: Netflix"></div>
  <div class="form-group"><label>Monto (CLP)</label><input type="number" id="ft-mon" placeholder="0" inputmode="numeric"></div>
  <div class="form-group"><label>Categoría</label><select id="ft-cat">
    ${Object.entries(CATEGORIAS_GASTO).map(([k, v]) => `<option value="${k}">${v.icon} ${v.label}</option>`).join('')}
  </select></div>
  <div class="form-group"><label>Día de vencimiento</label><input type="number" id="ft-dia" min="1" max="31" placeholder="ej: 10" inputmode="numeric"></div>
  <div class="form-actions">
    <button class="btn-cancel" onclick="Modal.hide()">Cancelar</button>
    <button class="btn-save" onclick="saveGastoFijo()">Agregar</button>
  </div>
</div>`);
}

function saveGastoFijo() {
  const nom = document.getElementById('ft-nom').value.trim();
  const mon = document.getElementById('ft-mon').value;
  if (!nom || !mon) { alert('Completa nombre y monto'); return; }
  const cfg = S.config();
  cfg.gastosFijos.push({ id: uid(), nombre: nom, monto: +mon, categoria: document.getElementById('ft-cat').value, diaPago: +document.getElementById('ft-dia').value || null });
  S.saveConfig(cfg); Modal.hide(); render();
}

function delGastoFijo(id) {
  const cfg = S.config();
  cfg.gastosFijos = cfg.gastosFijos.filter(t => t.id !== id);
  S.saveConfig(cfg); render();
}

function exportData() {
  const dump = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('fnz_')) try { dump[k] = JSON.parse(localStorage.getItem(k)); } catch {}
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' }));
  a.download = `finanzas_backup_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
}

function importData(input) {
  const file = input.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      Object.entries(data).forEach(([k, v]) => { if (k.startsWith('fnz_')) localStorage.setItem(k, JSON.stringify(v)); });
      alert('✓ Datos importados correctamente');
      render();
    } catch { alert('Error al leer el archivo'); }
  };
  reader.readAsText(file);
}

function clearAll() {
  if (!confirm('¿Borrar TODOS los datos? No se puede deshacer.')) return;
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('fnz_')) keys.push(k); }
  keys.forEach(k => localStorage.removeItem(k));
  render();
}

// ---- NAVIGATION ----
function navigate(view) {
  state.currentView = view;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  render();
}

function shiftMonth(dir) {
  const [y, m] = state.currentMonth.split('-').map(Number);
  const d = new Date(y, m - 1 + dir, 1);
  state.currentMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  document.getElementById('current-month-label').textContent = formatMonthLabel(state.currentMonth);
  render();
}

// ---- MAIN RENDER ----
function render() {
  document.getElementById('current-month-label').textContent = formatMonthLabel(state.currentMonth);
  const main = document.getElementById('main-content');

  switch (state.currentView) {
    case 'dashboard':
      main.innerHTML = renderDashboard();
      requestAnimationFrame(initDashChart);
      break;
    case 'ingresos':
      main.innerHTML = renderIngresos();
      break;
    case 'gastos':
      main.innerHTML = renderGastos();
      break;
    case 'proyeccion':
      main.innerHTML = renderProyeccion();
      requestAnimationFrame(initProyChart);
      break;
    case 'config':
      main.innerHTML = renderConfig();
      break;
  }
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  document.getElementById('prev-month').addEventListener('click', () => shiftMonth(-1));
  document.getElementById('next-month').addEventListener('click', () => shiftMonth(1));
  document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => navigate(b.dataset.view)));
  document.getElementById('modal-overlay').addEventListener('click', Modal.hide);

  render();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});
