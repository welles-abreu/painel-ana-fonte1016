// Navegação por Abas
function switchTab(tabId) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-selected', 'false');
  });
  const panel = document.getElementById('tab-' + tabId);
  if (panel) panel.classList.add('active');
  const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
  if (btn) {
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Guia Visual Interativo em 8 Capítulos
const guideChapters = [
  {
    title: '1. Boas-vindas e o que é a Fonte 1016',
    time: 'Cap. 1',
    body: 'A <strong>Fonte 1016</strong> (antiga Fonte 116 até 2022) reúne os recursos da <strong>Cobrança pelo Uso de Recursos Hídricos</strong> em rios de domínio da União, arrecadados pela ANA e repassados integralmente via <strong>Ação 00LX</strong> às Entidades Delegatárias de Agências de Água (Leis nº 9.433/1997 e nº 10.881/2004).'
  },
  {
    title: '2. Os 4 Indicadores Principais (KPIs)',
    time: 'Cap. 2',
    body: 'Os cards no topo resumem a realidade fiscal da Fonte 1016 e são atualizados diariamente a partir do SIOP SPARQL: Dotação Atual 2026, Empenhado e Pago acumulados em 10 anos, corte de <strong>-30,00% pela DRU</strong> na LOA 2025 e expansão de <strong>4 para 8 bacias federais</strong>.'
  },
  {
    title: '3. Gráfico 1: Série Histórica de 10 Anos (2017–2026)',
    time: 'Cap. 3',
    body: 'Mostra a evolução da Dotação Atual total (incluindo o superávit financeiro das Fontes 316/3016), do Empenhado e do Pago ao longo de 10 anos, superando <strong>R$ 1,104 bilhão</strong> autorizados na década.'
  },
  {
    title: '4. Gráfico 2: Efeito da DRU (EC nº 135/2024)',
    time: 'Cap. 4',
    body: 'Compara PLOA, LOA, Dotação Atual e Empenhado entre 2023 e 2026. Em <strong>2025</strong>, a promulgação da EC nº 135/2024 gerou um corte linear de exatos <strong>30,00%</strong> entre o PLOA (R$ 156,56 mi) e a LOA (R$ 109,59 mi) em todas as bacias.'
  },
  {
    title: '5. Gráfico 3: Execução por Bacia Hidrográfica (2026)',
    time: 'Cap. 5',
    body: 'Detalha os valores autorizados e empenhados nas <strong>8 bacias federais</strong> em 2026 (Ação 00LX): São Francisco, Paraíba do Sul, Rio Doce, PCJ, Rio Grande, Paranaíba, Piancó-Piranhas-Açu e Verde Grande.'
  },
  {
    title: '6. Gráfico 4 (Superávit 316/3016) e Simulador de R$ 100',
    time: 'Cap. 6',
    body: 'O Gráfico 4 mostra como saldos não executados retornam via superávit financeiro (Fontes 316 e 3016). Já o <strong>Simulador Cidadão</strong> traduz em uma nota de R$ 100 como a DRU de 30% altera o retorno dos recursos pagos pelos usuários de cada bacia.'
  },
  {
    title: '7. Auditoria Técnica e Infográfico Multiagêntico',
    time: 'Cap. 7',
    body: 'Na aba <strong>Auditoria &amp; Análise Técnica</strong> você confere as tabelas oficiais ao centavo (divergência R$ 0,00) do corte da DRU 2025 por bacia e da série 2017–2026. No <strong>Infográfico</strong>, veja o fluxo de coleta diária no SIOP SPARQL e a blindagem LGPD.'
  },
  {
    title: '8. Relatório Executivo (PDF) e Dados Abertos',
    time: 'Cap. 8',
    body: 'Na aba <strong>Relatório Executivo</strong>, clique em <em>Imprimir / Salvar em PDF</em> para gerar um documento técnico em formato A4. Na aba <strong>Dados Abertos</strong>, baixe os 3 CSVs e o JSON consolidado atualizados diariamente.'
  }
];

function selectGuideChapter(index) {
  const ch = guideChapters[index];
  if (!ch) return;
  const box = document.getElementById('guideActiveBox');
  if (box) {
    box.innerHTML = `<span class="badge badge-blue" style="margin-bottom:8px;">${ch.time}</span><h4 style="color:var(--primary-dark); margin-bottom:8px;">${ch.title}</h4><p style="color:var(--text-muted); font-size:0.95rem;">${ch.body}</p>`;
  }
  document.querySelectorAll('.chapter-btn').forEach((b, i) => {
    b.style.borderColor = i === index ? 'var(--primary)' : 'var(--border)';
    b.style.background = i === index ? 'var(--primary-light)' : 'var(--surface-alt)';
  });
}

// Simulador Didático R$ 100 (Base: Pesos das 8 Bacias na LOA 2026)
const simData = {
  pre: {
    note: '<strong>Até 2024 (Sem DRU — 100% na Bacia):</strong> Pela Lei nº 9.433/1997 e Lei nº 10.881/2004, cada R$ 100,00 pagos pelos usuários de água em rios federais retornava integralmente às respectivas bacias hidrográficas via Entidades Delegatárias.',
    segments: [
      { label: 'São Francisco (26,96%)', pct: 26.96, color: '#0369a1' },
      { label: 'Paraíba do Sul (16,66%)', pct: 16.66, color: '#0284c7' },
      { label: 'PCJ (15,19%)', pct: 15.19, color: '#0d9488' },
      { label: 'Rio Doce (14,01%)', pct: 14.01, color: '#059669' },
      { label: 'Rio Grande (13,73%)', pct: 13.73, color: '#6366f1' },
      { label: 'Paranaíba (11,54%)', pct: 11.54, color: '#8b5cf6' },
      { label: 'Piancó-Piranhas-Açu & Verde Grande (1,91%)', pct: 1.91, color: '#d97706' }
    ]
  },
  pos: {
    note: '<strong>A partir de 2025 (Com DRU de 30% — EC nº 135/2024):</strong> A DRU retém R$ 30,00 de cada R$ 100,00 no Tesouro livre (Fonte 1000). Apenas R$ 70,00 permanecem vinculados na Fonte 1016 para repasse às 8 bacias federais.',
    segments: [
      { label: 'DRU Tesouro Livre (30,00%)', pct: 30.00, color: '#dc2626' },
      { label: 'São Francisco (18,87%)', pct: 18.87, color: '#0369a1' },
      { label: 'Paraíba do Sul (11,66%)', pct: 11.66, color: '#0284c7' },
      { label: 'PCJ (10,63%)', pct: 10.63, color: '#0d9488' },
      { label: 'Rio Doce (9,81%)', pct: 9.81, color: '#059669' },
      { label: 'Rio Grande (9,61%)', pct: 9.61, color: '#6366f1' },
      { label: 'Paranaíba (8,08%)', pct: 8.08, color: '#8b5cf6' },
      { label: 'Piancó-Piranhas-Açu & Verde Grande (1,34%)', pct: 1.34, color: '#d97706' }
    ]
  }
};

function setSimMode(mode) {
  const data = simData[mode];
  const bar = document.getElementById('simBar');
  const legend = document.getElementById('simLegend');
  const note = document.getElementById('simNote');

  document.getElementById('btnSimPre').className = mode === 'pre' ? 'btn btn-primary' : 'btn btn-secondary';
  document.getElementById('btnSimPos').className = mode === 'pos' ? 'btn btn-primary' : 'btn btn-secondary';

  bar.innerHTML = data.segments.map(s =>
    `<div class="sim-seg" style="width:${s.pct}%; background:${s.color};" title="${s.label}: R$ ${s.pct.toFixed(2)}">${s.pct >= 8 ? 'R$ ' + s.pct.toFixed(1) : ''}</div>`
  ).join('');

  legend.innerHTML = data.segments.map(s =>
    `<div class="sim-item"><span class="sim-dot" style="background:${s.color}"></span><div><strong>${s.label}</strong><br/><span>R$ ${s.pct.toFixed(2).replace('.', ',')}</span></div></div>`
  ).join('');

  note.innerHTML = `<p>${data.note}</p>`;
}

function fmtBRL(v) {
  return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtMi(v) {
  return (Number(v) / 1e6).toFixed(2).replace('.', ',');
}

function fmtBi(v) {
  return (Number(v) / 1e9).toFixed(3).replace('.', ',');
}

const fallbackData = {
  metadata: { ultima_atualizacao: '2026-12-08' },
  totais_10_anos: { dotacao_atual_total_brl: 1104274766, empenhado_total_brl: 1058607719, pago_total_brl: 999562140, taxa_execucao_empenho_pct: 95.86 },
  serie_10_anos: [
    { ano: 2017, fontes: '116 / 316', bacias: 4, ploa: 67800000, loa: 67800000, atual_princ: 67800000, atual_sup: 0, atual_total: 67800000, emp_total: 67800000, pago_total: 62631430 },
    { ano: 2018, fontes: '116 / 316', bacias: 6, ploa: 88394647, loa: 88394647, atual_princ: 72737201, atual_sup: 0, atual_total: 72737201, emp_total: 70758283, pago_total: 68162243 },
    { ano: 2019, fontes: '116 / 316', bacias: 6, ploa: 81533121, loa: 81533121, atual_princ: 81533121, atual_sup: 0, atual_total: 81533121, emp_total: 80109175, pago_total: 62491178 },
    { ano: 2020, fontes: '116 / 316', bacias: 6, ploa: 91617028, loa: 91617028, atual_princ: 91617028, atual_sup: 0, atual_total: 91617028, emp_total: 86959075, pago_total: 71600106 },
    { ano: 2021, fontes: '116 / 316', bacias: 6, ploa: 82489311, loa: 82489311, atual_princ: 140169868, atual_sup: 0, atual_total: 140169868, emp_total: 140169867, pago_total: 139757423 },
    { ano: 2022, fontes: '116 / 316', bacias: 6, ploa: 169895362, loa: 169895362, atual_princ: 112808907, atual_sup: 21849367, atual_total: 134658274, emp_total: 134650913, pago_total: 134468559 },
    { ano: 2023, fontes: '1016 / 3016', bacias: 6, ploa: 142560000, loa: 142560000, atual_princ: 145090392, atual_sup: 11684098, atual_total: 156774490, emp_total: 143735031, pago_total: 143735031 },
    { ano: 2024, fontes: '1016 / 3016', bacias: 6, ploa: 151360841, loa: 151360841, atual_princ: 128685918, atual_sup: 837404, atual_total: 129523322, emp_total: 115517255, pago_total: 115108874 },
    { ano: 2025, fontes: '1016 / 3016', bacias: 7, ploa: 156561231, loa: 109592862, atual_princ: 91307340, atual_sup: 4009879, atual_total: 95317219, emp_total: 89715195, pago_total: 88892877 },
    { ano: 2026, fontes: '1016 / 3016', bacias: 8, ploa: 135380290, loa: 135380290, atual_princ: 134144243, atual_sup: 0, atual_total: 134144243, emp_total: 129192925, pago_total: 112714419 }
  ],
  bacias_2026: [
    { subtitulo: '6027', bacia: 'Rio São Francisco', loa: 36504001, atual: 37878786, emp: 37878786, pago: 36232260, pct_loa: 26.96 },
    { subtitulo: '6024', bacia: 'Rio Paraíba do Sul', loa: 22552740, atual: 22229013, emp: 21979382, pago: 19072887, pct_loa: 16.66 },
    { subtitulo: '6030', bacia: 'Rios PCJ (Piracicaba, Capivari e Jundiaí)', loa: 20560171, atual: 20415628, emp: 18815628, pago: 17809010, pct_loa: 15.19 },
    { subtitulo: '6025', bacia: 'Rio Doce', loa: 18969129, atual: 20504734, emp: 20504734, pago: 15908407, pct_loa: 14.01 },
    { subtitulo: '6046', bacia: 'Rio Grande', loa: 18592964, atual: 17780925, emp: 16280925, pago: 14503919, pct_loa: 13.73 },
    { subtitulo: '6029', bacia: 'Rio Paranaíba', loa: 15623235, atual: 13668470, emp: 13668470, pago: 9169386, pct_loa: 11.54 },
    { subtitulo: '6047', bacia: 'Rio Piancó-Piranhas-Açu', loa: 2112178, atual: 1200818, emp: 0, pago: 0, pct_loa: 1.56 },
    { subtitulo: '6028', bacia: 'Rio Verde Grande', loa: 465872, atual: 465869, emp: 65000, pago: 18550, pct_loa: 0.34 }
  ]
};

function renderDashboard(d) {
  const badge = document.getElementById('lastUpdateBadge');
  if (badge && d.metadata?.ultima_atualizacao) {
    badge.textContent = `Atualizado em ${d.metadata.ultima_atualizacao}`;
  }

  const y2026 = d.serie_10_anos.find(x => x.ano === 2026);
  if (y2026) {
    const pct2026 = y2026.atual_total > 0 ? ((y2026.emp_total / y2026.atual_total) * 100).toFixed(2).replace('.', ',') : '0,00';
    const elV = document.getElementById('kpiAtual2026Val');
    const elD = document.getElementById('kpiAtual2026Desc');
    if (elV) elV.textContent = `R$ ${fmtMi(y2026.atual_total)} mi`;
    if (elD) elD.textContent = `Execução empenhada de R$ ${fmtMi(y2026.emp_total)} mi (${pct2026}% da dotação atual).`;
  }

  if (d.totais_10_anos) {
    const t = d.totais_10_anos;
    const elV = document.getElementById('kpiAcum10yVal');
    const elD = document.getElementById('kpiAcum10yDesc');
    if (elV) elV.textContent = `R$ ${fmtBi(t.dotacao_atual_total_brl)} bi`;
    if (elD) elD.textContent = `R$ ${fmtBi(t.empenhado_total_brl)} bi empenhados (${String(t.taxa_execucao_empenho_pct).replace('.', ',')}% ) e R$ ${fmtMi(t.pago_total_brl)} mi pagos em 10 anos.`;
  }

  // Render Tabela Série 10 Anos
  const tb10 = document.getElementById('tbodySerie10');
  if (tb10) {
    tb10.innerHTML = d.serie_10_anos.map(x => {
      const pct = x.atual_total > 0 ? ((x.emp_total / x.atual_total) * 100).toFixed(2).replace('.', ',') + '%' : '—';
      const badgeHtml = x.ano === 2025
        ? '<span class="badge badge-red">DRU -30%</span>'
        : (x.emp_total / x.atual_total >= 0.96 ? `<span class="badge badge-green">${pct}</span>` : pct);
      return `<tr>
        <td><strong>${x.ano}</strong></td>
        <td><code>${x.fontes}</code></td>
        <td class="num">${x.bacias}</td>
        <td class="num">${fmtBRL(x.ploa)}</td>
        <td class="num">${x.ano === 2025 ? `<strong>${fmtBRL(x.loa)}</strong>` : fmtBRL(x.loa)}</td>
        <td class="num">${fmtBRL(x.atual_total)}</td>
        <td class="num">${fmtBRL(x.emp_total)}</td>
        <td class="num">${fmtBRL(x.pago_total)}</td>
        <td class="num">${badgeHtml}</td>
      </tr>`;
    }).join('');
  }

  // Render Tabela Bacias 2026
  const tbBac = document.getElementById('tbodyBacias2026');
  if (tbBac) {
    tbBac.innerHTML = d.bacias_2026.map(b => `<tr>
      <td><code>${b.subtitulo}</code></td>
      <td>${b.bacia}</td>
      <td class="num">${fmtBRL(b.loa)}</td>
      <td class="num">${fmtBRL(b.atual)}</td>
      <td class="num">${fmtBRL(b.emp)}</td>
      <td class="num">${fmtBRL(b.pago)}</td>
      <td class="num">${Number(b.pct_loa).toFixed(2).replace('.', ',')}%</td>
    </tr>`).join('');
  }

  if (typeof Chart === 'undefined') return;
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.color = '#334155';

  // Gráfico 1: Série 10 anos
  new Chart(document.getElementById('chart1016_10y'), {
    type: 'bar',
    data: {
      labels: d.serie_10_anos.map(x => String(x.ano)),
      datasets: [
        { label: 'Dotação Atual Total (116/1016 + 316/3016)', data: d.serie_10_anos.map(x => +(x.atual_total / 1e6).toFixed(2)), backgroundColor: '#38bdf8', borderRadius: 4 },
        { label: 'Empenhado Total (R$ Milhões)', data: d.serie_10_anos.map(x => +(x.emp_total / 1e6).toFixed(2)), backgroundColor: '#0369a1', borderRadius: 4 },
        { label: 'Pago Total (R$ Milhões)', data: d.serie_10_anos.map(x => +(x.pago_total / 1e6).toFixed(2)), type: 'line', borderColor: '#059669', backgroundColor: 'rgba(5, 150, 105, 0.1)', borderWidth: 2.5, tension: 0.25 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, title: { display: true, text: 'R$ Milhões' } } } }
  });

  // Gráfico 2: Impacto DRU (2023-2026)
  const s23_26 = d.serie_10_anos.filter(x => x.ano >= 2023);
  new Chart(document.getElementById('chartDruImpacto'), {
    type: 'bar',
    data: {
      labels: s23_26.map(x => x.ano === 2025 ? '2025 (Início DRU 30%)' : (x.ano === 2026 ? '2026 (Já c/ DRU)' : String(x.ano))),
      datasets: [
        { label: 'PLOA (R$ mi)', data: s23_26.map(x => +(x.ploa / 1e6).toFixed(2)), backgroundColor: '#64748b', borderRadius: 4 },
        { label: 'LOA Aprovada (R$ mi)', data: s23_26.map(x => +(x.loa / 1e6).toFixed(2)), backgroundColor: '#dc2626', borderRadius: 4 },
        { label: 'Dotação Atual Fte 1016 (R$ mi)', data: s23_26.map(x => +(x.atual_princ / 1e6).toFixed(2)), backgroundColor: '#0284c7', borderRadius: 4 },
        { label: 'Empenhado Total (R$ mi)', data: s23_26.map(x => +(x.emp_total / 1e6).toFixed(2)), backgroundColor: '#059669', borderRadius: 4 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, title: { display: true, text: 'R$ Milhões' } } } }
  });

  // Gráfico 3: Execução por Bacia em 2026
  new Chart(document.getElementById('chartBacias2026'), {
    type: 'bar',
    data: {
      labels: d.bacias_2026.map(b => b.bacia.replace('Rios PCJ (Piracicaba, Capivari e Jundiaí)', 'PCJ').replace('Rio ', '')),
      datasets: [
        { label: 'Dotação Atual 2026 (R$ mi)', data: d.bacias_2026.map(b => +(b.atual / 1e6).toFixed(2)), backgroundColor: '#38bdf8', borderRadius: 4 },
        { label: 'Empenhado 2026 (R$ mi)', data: d.bacias_2026.map(b => +(b.emp / 1e6).toFixed(2)), backgroundColor: '#0369a1', borderRadius: 4 }
      ]
    },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { beginAtZero: true, title: { display: true, text: 'R$ Milhões' } } } }
  });

  // Gráfico 4: Fonte Principal vs Superávit (2021-2026)
  const s21_26 = d.serie_10_anos.filter(x => x.ano >= 2021);
  new Chart(document.getElementById('chartSuperavit'), {
    type: 'bar',
    data: {
      labels: s21_26.map(x => String(x.ano)),
      datasets: [
        { label: 'Fonte Principal 116 / 1016 (R$ mi)', data: s21_26.map(x => +(x.atual_princ / 1e6).toFixed(2)), backgroundColor: '#0369a1' },
        { label: 'Superávit Exercícios Anteriores 316 / 3016 (R$ mi)', data: s21_26.map(x => +(x.atual_sup / 1e6).toFixed(2)), backgroundColor: '#d97706' }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, title: { display: true, text: 'R$ Milhões (Dotação Atual)' } } } }
  });
}

function showDataStatus(message) {
  const banner = document.getElementById('dataStatusBanner');
  if (!banner) return;
  banner.innerHTML = `<p><strong>Aviso de carregamento:</strong> ${message}</p>`;
  banner.style.display = 'block';
}

document.addEventListener('DOMContentLoaded', async () => {
  setSimMode('pos');
  selectGuideChapter(0);

  let data = fallbackData;
  try {
    const resp = await fetch(`data/dados_consolidados.json?v=${Date.now()}`, { cache: 'no-store' });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    data = await resp.json();
  } catch (err) {
    showDataStatus(`Não foi possível atualizar <code>data/dados_consolidados.json</code> (${err?.message || 'modo offline'}). Exibindo série consolidada de contingência.`);
  }
  if (typeof Chart === 'undefined') {
    showDataStatus('A biblioteca de gráficos (Chart.js) não pôde ser carregada. As tabelas e indicadores continuam disponíveis.');
  }
  renderDashboard(data);
});
