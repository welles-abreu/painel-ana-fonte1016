# Observatório da Fonte 1016 — Cobrança pelo Uso de Recursos Hídricos / ANA (2017–2026)

🌐 **Painel publicado:** [https://welles-abreu.github.io/painel-ana-fonte1016/](https://welles-abreu.github.io/painel-ana-fonte1016/)

Painel interativo, auditoria técnica de 10 anos, infográfico multiagêntico, relatório executivo pronto para impressão em PDF, guia visual interativo e dados abertos sobre a **Fonte Orçamentária 1016** (antiga Fonte 116 até 2022) e o repasse dos recursos da **Cobrança pelo Uso de Recursos Hídricos** em bacias de domínio da União às **Entidades Delegatárias**, sob gestão da **Agência Nacional de Águas e Saneamento Básico (ANA)**.

## O que você encontra neste projeto

- **Painel Interativo (10 Anos):** Evolução da execução orçamentária da Ação `00LX` (2017–2026), impacto da **EC nº 135/2024 (DRU de 30%)** a partir da LOA 2025, expansão de 4 para 8 bacias hidrográficas federais e fluxo do superávit financeiro (Fonte `316` → `3016`).
- **Simulador Cidadão ("Para onde vão cada R$ 100"):** Ferramenta didática comparando o repasse integral às 8 bacias federais antes e depois da retenção de 30% da DRU sobre a arrecadação.
- **Auditoria & Análise Técnica:** Conferência matemática ao centavo (`R$ 0,00` de divergência) do corte de exatamente `30,00%` na LOA 2025 (`-R$ 46,97 milhões` entre PLOA e LOA em todas as 7 bacias) e detalhamento por subtítulo/bacia em 2026.
- **Infográfico Multiagêntico:** Fluxo visual explicando como agentes especializados atuaram na coleta de dados públicos no SIOP SPARQL, pesquisa jurídica, auditoria matemática e blindagem LGPD.
- **Relatório Executivo (PDF):** Documento técnico completo com formatação dedicada para impressão/salvamento em PDF diretamente pelo navegador.
- **Guia Visual Interativo:** Roteiro em 8 capítulos para navegação cidadã pelo painel.
- **Dados Abertos (`data/`):** Datasets auditados em CSV e JSON com links diretos para os portais oficiais (SIOP, ANA, Portal da Transparência, Tesouro Transparente, SIGA Brasil e Planalto).
- **Atualização Diária Automática (`.github/workflows/atualizar-dados.yml`):** Rotina agendada no GitHub Actions (todos os dias às 06h00 BRT / 09h00 UTC, além de disparo manual via `workflow_dispatch`) que executa `scripts/atualizar_siop.py` no endpoint oficial do SIOP SPARQL e atualiza automaticamente o JSON/CSVs e o painel publicado no GitHub Pages sempre que houver novos empenhos ou pagamentos.

## Conformidade LGPD e Transparência Pública

Este projeto utiliza **exclusivamente dados públicos oficiais** e observa integralmente a Lei Geral de Proteção de Dados (Lei nº 13.709/2018) e a Lei de Acesso à Informação (Lei nº 12.527/2011). Nenhum dado pessoal ou informação de trâmite administrativo interno é armazenado ou exibido.

## Stack Tecnológica

- **Frontend:** HTML5 semântico, CSS3 responsivo, JavaScript (ES6+) e [Chart.js 4.4.3](https://www.chartjs.org/).
- **Automação e Dados:** Python 3.12 (`scripts/atualizar_siop.py`) consultando o endpoint oficial **SIOP SPARQL**, orquestrado via GitHub Actions (`.github/workflows/atualizar-dados.yml`).
- **Publicação:** GitHub Pages (estático, com `.nojekyll`).

## Licença

Distribuído sob a licença **MIT** — veja o arquivo [LICENSE](LICENSE) para detalhes. Copyright (c) 2026 Welles Matias de Abreu.
