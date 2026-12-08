// Navegação por Abas
function switchTab(tabId) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  const panel = document.getElementById('tab-' + tabId);
  if (panel) panel.classList.add('active');
  const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
  if (btn) btn.classList.add('active');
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
    body: 'Os cards no topo resumem a realidade fiscal da Fonte 1016: <strong>R$ 134,14 mi</strong> de Dotação Atual em 2026, <strong>96,31%</strong> de execução empenhada (R$ 129,19 mi), o corte exato de <strong>-30,00% pela DRU</strong> entre o PLOA e a LOA 2025 (R$ 46,97 mi) e a expansão de <strong>4 para 8 bacias federais</strong> em 10 anos.'
  },
  {
    title: '3. Gráfico 1: Série Histórica de 10 Anos (2017–2026)',
    time: 'Cap. 3',
    body: 'Mostra a evolução da Dotação Atual total (incluindo o superávit financeiro das Fontes 316/3016) e do Empenhado ao longo de 10 anos, somando <strong>R$ 1,104 bilhão</strong> autorizados e <strong>R$ 1,059 bilhão</strong> empenhados (95,86% de execução acumulada).'
  },
  {
    title: '4. Gráfico 2: Efeito da DRU (EC nº 135/2024)',
    time: 'Cap. 4',
    body: 'Compara PLOA, LOA, Dotação Atual e Empenhado entre 2023 e 2026. Em <strong>2025</strong>, a promulgação da EC nº 135/2024 gerou um corte linear de exatos <strong>30,00%</strong> entre o PLOA (R$ 156,56 mi) e a LOA (R$ 109,59 mi) em todas as bacias.'
  },
  {
    title: '5. Gráfico 3: Execução por Bacia Hidrográfica (2026)',
    time: 'Cap. 5',
    body: 'Detalha os valores autorizados e empenhados nas <strong>8 bacias federais</strong> em 2026 (Ação 00LX): São Francisco (R$ 37,88 mi), Paraíba do Sul (R$ 22,23 mi), Rio Doce (R$ 20,50 mi), PCJ (R$ 20,42 mi), Rio Grande (R$ 17,78 mi), Paranaíba (R$ 13,67 mi), Piancó-Piranhas-Açu (R$ 1,20 mi) e Verde Grande (R$ 0,47 mi).'
  },
  {
    title: '6. Gráfico 4 (Superávit 316/3016) e Simulador de R$ 100',
    time: 'Cap. 6',
    body: 'O Gráfico 4 mostra como saldos não executados retornam via superávit financeiro (Fontes 316 e 3016). Já o <strong>Simulador Cidadão</strong> traduz em uma nota de R$ 100 como a DRU de 30% altera o retorno dos recursos pagos pelos usuários de cada bacia.'
  },
  {
    title: '7. Auditoria Técnica e Infográfico Multiagêntico',
    time: 'Cap. 7',
    body: 'Na aba <strong>Auditoria &amp; Análise Técnica</strong> você confere as tabelas oficiais ao centavo (divergência R$ 0,00) do corte da DRU 2025 por bacia e da série 2017–2026. No <strong>Infográfico</strong>, veja o fluxo de coleta no SIOP SPARQL e a blindagem LGPD.'
  },
  {
    title: '8. Relatório Executivo (PDF) e Dados Abertos',
    time: 'Cap. 8',
    body: 'Na aba <strong>Relatório Executivo</strong>, clique em <em>Imprimir / Salvar em PDF</em> para gerar um documento técnico em formato A4. Na aba <strong>Dados Abertos</strong>, baixe os 3 CSVs e o JSON consolidado para análises em Excel, Python, R ou Power BI.'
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

// Inicialização dos Gráficos Chart.js
document.addEventListener('DOMContentLoaded', () => {
  setSimMode('pos');
  selectGuideChapter(0);

  if (typeof Chart === 'undefined') return;

  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.color = '#334155';

  // Gráfico 1: Série 10 anos Fonte 116/1016 + 316/3016 (SIOP SPARQL)
  new Chart(document.getElementById('chart1016_10y'), {
    type: 'bar',
    data: {
      labels: ['2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'],
      datasets: [
        {
          label: 'Dotação Atual Total (116/1016 + 316/3016)',
          data: [67.80, 72.74, 81.53, 91.62, 140.17, 134.66, 156.77, 129.52, 95.32, 134.14],
          backgroundColor: '#38bdf8',
          borderRadius: 4
        },
        {
          label: 'Empenhado Total (R$ Milhões)',
          data: [67.80, 70.76, 80.11, 86.96, 140.17, 134.65, 143.74, 115.52, 89.72, 129.19],
          backgroundColor: '#0369a1',
          borderRadius: 4
        },
        {
          label: 'Pago Total (R$ Milhões)',
          data: [62.63, 68.16, 62.49, 71.60, 139.76, 134.47, 143.74, 115.11, 88.89, 112.71],
          type: 'line',
          borderColor: '#059669',
          backgroundColor: 'rgba(5, 150, 105, 0.1)',
          borderWidth: 2.5,
          tension: 0.25
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, title: { display: true, text: 'R$ Milhões' } }
      }
    }
  });

  // Gráfico 2: Impacto da DRU 2025 e Contingenciamento (2023-2026, Fonte 1016)
  new Chart(document.getElementById('chartDruImpacto'), {
    type: 'bar',
    data: {
      labels: ['2023', '2024', '2025 (Início DRU 30%)', '2026 (Já c/ DRU)'],
      datasets: [
        { label: 'PLOA (R$ mi)', data: [142.56, 151.36, 156.56, 135.38], backgroundColor: '#64748b', borderRadius: 4 },
        { label: 'LOA Aprovada (R$ mi)', data: [142.56, 151.36, 109.59, 135.38], backgroundColor: '#dc2626', borderRadius: 4 },
        { label: 'Dotação Atual Fte 1016 (R$ mi)', data: [145.09, 128.69, 91.31, 134.14], backgroundColor: '#0284c7', borderRadius: 4 },
        { label: 'Empenhado Fte 1016 (R$ mi)', data: [132.05, 114.92, 86.73, 129.19], backgroundColor: '#059669', borderRadius: 4 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, title: { display: true, text: 'R$ Milhões' } }
      }
    }
  });

  // Gráfico 3: Execução por Bacia Hidrográfica em 2026 (Ação 00LX)
  new Chart(document.getElementById('chartBacias2026'), {
    type: 'bar',
    data: {
      labels: ['São Francisco', 'Paraíba do Sul', 'Rio Doce', 'PCJ', 'Rio Grande', 'Paranaíba', 'Piancó-Piranhas-Açu', 'Verde Grande'],
      datasets: [
        { label: 'Dotação Atual 2026 (R$ mi)', data: [37.88, 22.23, 20.50, 20.42, 17.78, 13.67, 1.20, 0.47], backgroundColor: '#38bdf8', borderRadius: 4 },
        { label: 'Empenhado 2026 (R$ mi)', data: [37.88, 21.98, 20.50, 18.82, 16.28, 13.67, 0.00, 0.07], backgroundColor: '#0369a1', borderRadius: 4 }
      ]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { beginAtZero: true, title: { display: true, text: 'R$ Milhões' } }
      }
    }
  });

  // Gráfico 4: Fonte Principal (116/1016) vs Superávit Financeiro (316/3016)
  new Chart(document.getElementById('chartSuperavit'), {
    type: 'bar',
    data: {
      labels: ['2021', '2022', '2023', '2024', '2025', '2026'],
      datasets: [
        { label: 'Fonte Principal 116 / 1016 (R$ mi)', data: [140.17, 112.81, 145.09, 128.69, 91.31, 134.14], backgroundColor: '#0369a1' },
        { label: 'Superávit Exercícios Anteriores 316 / 3016 (R$ mi)', data: [0, 21.85, 11.68, 0.84, 4.01, 0], backgroundColor: '#d97706' }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { stacked: true },
        y: { stacked: true, beginAtZero: true, title: { display: true, text: 'R$ Milhões (Dotação Atual)' } }
      }
    }
  });
});
