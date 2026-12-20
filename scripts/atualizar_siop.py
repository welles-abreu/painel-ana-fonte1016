#!/usr/bin/env python3
"""
Atualizador diário do Observatório da Fonte 1016 (ANA / Ação 00LX).
Consulta o endpoint oficial SIOP SPARQL, audita as somas e atualiza os CSVs e JSON em data/.
Usa apenas biblioteca padrão do Python 3 (sem dependências externas).
"""

import csv
import datetime
import http.client
import json
import os
import socket
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ENDPOINT = "https://www1.siop.planejamento.gov.br/sparql/"
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT_DIR, "data")
BRT = datetime.timezone(datetime.timedelta(hours=-3))
MAX_RETRIES = 4
REQUEST_TIMEOUT = 30
BACKOFF_SECONDS = (5, 15, 30)
EXPECTED_YEARS = tuple(range(2017, 2027))


def run_sparql(query: str, label: str = "") -> list[dict]:
    headers = {
        "Accept": "application/sparql-results+json",
        "User-Agent": "ObservatorioFonte1016/1.0",
    }
    post_payload = urllib.parse.urlencode({"query": query}).encode("utf-8")
    get_url = ENDPOINT + "?query=" + urllib.parse.quote(query) + "&format=json"
    context = f" ({label})" if label else ""

    last_exc: Exception | None = None
    for attempt in range(1, MAX_RETRIES + 1):
        method = "POST" if attempt % 2 == 1 else "GET"
        if method == "POST":
            req = urllib.request.Request(
                ENDPOINT,
                data=post_payload,
                headers=headers,
                method="POST",
            )
        else:
            req = urllib.request.Request(
                get_url,
                headers=headers,
                method="GET",
            )

        try:
            with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            rows = []
            for b in data.get("results", {}).get("bindings", []):
                rows.append({k: v.get("value", "") for k, v in b.items()})
            return rows
        except urllib.error.HTTPError as exc:
            if exc.code != 429 and exc.code < 500:
                raise
            last_exc = exc
        except (
            urllib.error.URLError,
            TimeoutError,
            socket.timeout,
            http.client.HTTPException,
            OSError,
            json.JSONDecodeError,
        ) as exc:
            last_exc = exc

        print(
            f"[SIOP]{context} tentativa {attempt}/{MAX_RETRIES} ({method}) falhou: {last_exc}",
            file=sys.stderr,
            flush=True,
        )
        if attempt < MAX_RETRIES:
            wait_s = BACKOFF_SECONDS[attempt - 1]
            time.sleep(wait_s)

    raise RuntimeError(
        f"Falha ao consultar SIOP SPARQL{context} após {MAX_RETRIES} tentativas: {last_exc}"
    ) from last_exc


def existing_datasets_valid() -> bool:
    json_path = os.path.join(DATA_DIR, "dados_consolidados.json")
    csv_files = (
        "serie_10anos_fonte1016_2017_2026.csv",
        "auditoria_dru_2025_por_bacia.csv",
        "execucao_bacias_2017_2026.csv",
    )
    if not os.path.exists(json_path):
        return False
    try:
        with open(json_path, "r", encoding="utf-8") as f:
            payload = json.load(f)
    except (OSError, json.JSONDecodeError):
        return False

    for key in ("serie_10_anos", "auditoria_dru_2025", "bacias_2026"):
        if not payload.get(key):
            return False

    for name in csv_files:
        path = os.path.join(DATA_DIR, name)
        if not os.path.exists(path) or os.path.getsize(path) <= 0:
            return False

    return True


def to_float(val) -> float:
    try:
        return round(float(val), 2) if val not in (None, "") else 0.0
    except (ValueError, TypeError):
        return 0.0


def clean_bacia(label: str) -> str:
    for prefix in ("Na Bacia dos ", "Na Bacia do ", "Na Bacia das ", "Na Bacia da "):
        if label.startswith(prefix):
            return label[len(prefix):]
    return label


def fetch_year(ano: int) -> list[dict]:
    fontes = '"116", "316"' if ano <= 2022 else '"1016", "2016", "3016"'
    query = f"""
PREFIX loa: <http://vocab.e.gov.br/2013/09/loa#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
SELECT ?ano ?fonteCod ?acaoCod ?subCod ?subLabel
       (SUM(?ploa) AS ?ploa) (SUM(?loa) AS ?loa) (SUM(?atual) AS ?atual)
       (SUM(?emp) AS ?emp) (SUM(?pago) AS ?pago)
WHERE {{
  GRAPH <http://orcamento.dados.gov.br/{ano}/> {{
    ?d a loa:ItemDespesa ;
       loa:temExercicio [ loa:identificador ?ano ] ;
       loa:temFonteRecursos [ loa:codigo ?fonteCod ] ;
       loa:temAcao [ loa:codigo ?acaoCod ] .
    OPTIONAL {{ ?d loa:temSubtitulo [ loa:codigo ?subCod ; rdfs:label ?subLabel ] . }}
    OPTIONAL {{ ?d loa:valorProjetoLei ?ploa . }}
    OPTIONAL {{ ?d loa:valorDotacaoInicial ?loa . }}
    OPTIONAL {{ ?d loa:valorLeiMaisCredito ?atual . }}
    OPTIONAL {{ ?d loa:valorEmpenhado ?emp . }}
    OPTIONAL {{ ?d loa:valorPago ?pago . }}
    FILTER (?fonteCod IN ({fontes}))
  }}
}}
GROUP BY ?ano ?fonteCod ?acaoCod ?subCod ?subLabel
ORDER BY ?fonteCod ?acaoCod ?subCod
"""
    return run_sparql(query, label=f"ano {ano}")


def main():
    os.makedirs(DATA_DIR, exist_ok=True)
    all_rows = []
    try:
        for idx, ano in enumerate(EXPECTED_YEARS):
            rows = fetch_year(ano)
            all_rows.extend(rows)
            if idx < len(EXPECTED_YEARS) - 1:
                time.sleep(0.3)

        if not all_rows:
            raise RuntimeError("Nenhum dado retornado pelo SIOP SPARQL.")

        returned_years = {int(r["ano"]) for r in all_rows}
        missing_years = sorted(set(EXPECTED_YEARS) - returned_years)
        if missing_years:
            raise RuntimeError(
                f"Dados incompletos retornados pelo SIOP SPARQL. Anos ausentes: {missing_years}"
            )
    except Exception as exc:
        allow_stale = os.environ.get("SIOP_ALLOW_STALE", "").strip().lower() in (
            "1",
            "true",
            "yes",
        )
        if allow_stale and existing_datasets_valid():
            print(
                f"::warning::SIOP SPARQL temporariamente indisponível ({exc}). "
                "Mantendo datasets consolidados existentes sem alterações."
            )
            return
        raise

    # 1. Série 10 anos
    serie_10 = []
    for ano in EXPECTED_YEARS:
        yr = [r for r in all_rows if int(r["ano"]) == ano]
        princ = [r for r in yr if r["fonteCod"] in ("116", "1016")]
        sup = [r for r in yr if r["fonteCod"] in ("316", "3016", "2016")]

        ploa = round(sum(to_float(r.get("ploa")) for r in princ), 2)
        loa = round(sum(to_float(r.get("loa")) for r in princ), 2)
        atual_p = round(sum(to_float(r.get("atual")) for r in princ), 2)
        emp_p = round(sum(to_float(r.get("emp")) for r in princ), 2)
        pago_p = round(sum(to_float(r.get("pago")) for r in princ), 2)

        atual_s = round(sum(to_float(r.get("atual")) for r in sup), 2)
        emp_s = round(sum(to_float(r.get("emp")) for r in sup), 2)
        pago_s = round(sum(to_float(r.get("pago")) for r in sup), 2)

        bacias = len({
            r.get("subCod")
            for r in yr
            if (to_float(r.get("atual")) > 0 or to_float(r.get("ploa")) > 0) and r.get("subCod")
        })
        fonte_codigos = "116 / 316" if ano <= 2022 else "1016 / 3016"

        serie_10.append({
            "ano": ano,
            "fontes": fonte_codigos,
            "bacias": bacias,
            "ploa": int(round(ploa)),
            "loa": int(round(loa)),
            "atual_princ": int(round(atual_p)),
            "atual_sup": int(round(atual_s)),
            "atual_total": int(round(atual_p + atual_s)),
            "emp_total": int(round(emp_p + emp_s)),
            "pago_total": int(round(pago_p + pago_s)),
        })

    # 2. Auditoria DRU 2025
    rows_2025 = sorted(
        [r for r in all_rows if int(r["ano"]) == 2025 and r["fonteCod"] == "1016"],
        key=lambda x: x.get("subCod", ""),
    )
    auditoria_dru_2025 = []
    for r in rows_2025:
        pl = int(round(to_float(r.get("ploa"))))
        lo = int(round(to_float(r.get("loa"))))
        at = int(round(to_float(r.get("atual"))))
        em = int(round(to_float(r.get("emp"))))
        dru = pl - lo
        pct = round((dru / pl) * 100, 2) if pl > 0 else 0.0
        auditoria_dru_2025.append({
            "subtitulo": r.get("subCod", ""),
            "bacia": clean_bacia(r.get("subLabel", "")),
            "ploa": pl,
            "loa": lo,
            "dru": dru,
            "pct_dru": pct,
            "atual": at,
            "emp": em,
        })

    # 3. Bacias 2026
    rows_2026 = [r for r in all_rows if int(r["ano"]) == 2026 and r["fonteCod"] == "1016"]
    total_loa_2026 = sum(to_float(r.get("loa")) for r in rows_2026)
    bacias_2026 = []
    for r in sorted(rows_2026, key=lambda x: to_float(x.get("loa")), reverse=True):
        lo = int(round(to_float(r.get("loa"))))
        at = int(round(to_float(r.get("atual"))))
        em = int(round(to_float(r.get("emp"))))
        pa = int(round(to_float(r.get("pago"))))
        pct_loa = round((lo / total_loa_2026) * 100, 2) if total_loa_2026 > 0 else 0.0
        bacias_2026.append({
            "subtitulo": r.get("subCod", ""),
            "bacia": clean_bacia(r.get("subLabel", "")),
            "loa": lo,
            "atual": at,
            "emp": em,
            "pago": pa,
            "pct_loa": pct_loa,
        })

    # Totais 10 anos
    tot_atual = sum(x["atual_total"] for x in serie_10)
    tot_emp = sum(x["emp_total"] for x in serie_10)
    tot_pago = sum(x["pago_total"] for x in serie_10)
    dru_total_2025 = sum(x["dru"] for x in auditoria_dru_2025)
    ploa_total_2025 = sum(x["ploa"] for x in auditoria_dru_2025)

    totais_10_anos = {
        "dotacao_atual_total_brl": tot_atual,
        "empenhado_total_brl": tot_emp,
        "pago_total_brl": tot_pago,
        "taxa_execucao_empenho_pct": round((tot_emp / tot_atual) * 100, 2) if tot_atual else 0.0,
        "bacias_2017": serie_10[0]["bacias"],
        "bacias_2026": serie_10[-1]["bacias"],
        "retencao_dru_2025_ploa_loa_brl": dru_total_2025,
        "retencao_dru_2025_pct": round((dru_total_2025 / ploa_total_2025) * 100, 2) if ploa_total_2025 else 0.0,
    }

    # Check if data changed vs existing JSON
    json_path = os.path.join(DATA_DIR, "dados_consolidados.json")
    today_str = datetime.datetime.now(BRT).date().isoformat()
    existing_data = {}
    if os.path.exists(json_path):
        with open(json_path, "r", encoding="utf-8") as f:
            existing_data = json.load(f)

    new_payload = {
        "metadata": {
            "titulo": "Observatório da Fonte 1016 — Cobrança pelo Uso de Recursos Hídricos / ANA (2017-2026)",
            "descricao": "Dados públicos consolidados e auditados diretamente do endpoint SIOP SPARQL (Ação 00LX — Fontes 116/316 até 2022 e 1016/3016 a partir de 2023), referentes às transferências da cobrança pelo uso da água às Entidades Delegatárias geridas pela ANA.",
            "conformidade": "100% dados públicos (SIOP, ANA, MPO, Tesouro Nacional, Planalto). Sem dados pessoais (LGPD) e sem informações de processos internos.",
            "ultima_atualizacao": existing_data.get("metadata", {}).get("ultima_atualizacao", today_str),
        },
        "fontes_oficiais": existing_data.get("fontes_oficiais", [
            {"nome": "SIOP - Painel do Orçamento Federal & SPARQL", "url": "https://www1.siop.planejamento.gov.br"},
            {"nome": "ANA - Cobrança pelo Uso de Recursos Hídricos", "url": "https://www.gov.br/ana/pt-br/assuntos/gestao-das-aguas/cobranca-pelo-uso-de-recursos-hidricos"},
            {"nome": "ANA - Entidades Delegatárias e Contratos de Gestão", "url": "https://www.gov.br/ana/pt-br/assuntos/gestao-das-aguas/entidades-delegatarias"},
            {"nome": "Portal da Transparência (CGU)", "url": "https://portaldatransparencia.gov.br/"},
            {"nome": "Tesouro Transparente", "url": "https://www.tesourotransparente.gov.br"},
            {"nome": "SIGA Brasil (Senado Federal)", "url": "https://www12.senado.leg.br/orcamento/sigabrasil"},
        ]),
        "totais_10_anos": totais_10_anos,
        "serie_10_anos": serie_10,
        "auditoria_dru_2025": auditoria_dru_2025,
        "bacias_2026": bacias_2026,
    }

    # Only bump ultima_atualizacao if numbers actually changed
    if (
        existing_data.get("serie_10_anos") != serie_10
        or existing_data.get("bacias_2026") != bacias_2026
        or existing_data.get("auditoria_dru_2025") != auditoria_dru_2025
    ):
        new_payload["metadata"]["ultima_atualizacao"] = today_str

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(new_payload, f, ensure_ascii=False, indent=2)

    # Write CSVs
    with open(os.path.join(DATA_DIR, "serie_10anos_fonte1016_2017_2026.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["ano", "fonte_codigos", "bacias_ativas", "ploa_principal_brl", "loa_principal_brl", "atual_total_brl", "emp_total_brl", "pago_total_brl", "origem_dado"])
        for x in serie_10:
            w.writerow([x["ano"], x["fontes"], x["bacias"], x["ploa"], x["loa"], x["atual_total"], x["emp_total"], x["pago_total"], "SIOP SPARQL (Acao 00LX)"])

    with open(os.path.join(DATA_DIR, "auditoria_dru_2025_por_bacia.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["subtitulo_cod", "bacia_hidrografica", "ploa_2025_brl", "loa_2025_brl", "retencao_dru_brl", "aliquota_dru_pct", "dotacao_atual_2025_brl", "empenhado_2025_brl"])
        for x in auditoria_dru_2025:
            w.writerow([x["subtitulo"], x["bacia"], x["ploa"], x["loa"], x["dru"], x["pct_dru"], x["atual"], x["emp"]])

    with open(os.path.join(DATA_DIR, "execucao_bacias_2017_2026.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["ano", "fonte", "subtitulo_cod", "bacia_hidrografica", "ploa_brl", "loa_brl", "dotacao_atual_brl", "empenhado_brl", "pago_brl"])
        for r in sorted(all_rows, key=lambda x: (int(x["ano"]), x["fonteCod"], x.get("subCod", ""))):
            pl = int(round(to_float(r.get("ploa"))))
            at = int(round(to_float(r.get("atual"))))
            em = int(round(to_float(r.get("emp"))))
            if pl == 0 and at == 0 and em == 0:
                continue
            w.writerow([
                r["ano"],
                r["fonteCod"],
                r.get("subCod", ""),
                clean_bacia(r.get("subLabel", "")),
                pl,
                int(round(to_float(r.get("loa")))),
                at,
                em,
                int(round(to_float(r.get("pago")))),
            ])

    print(f"Atualização concluída. Última alteração de dados: {new_payload['metadata']['ultima_atualizacao']}")


if __name__ == "__main__":
    main()
