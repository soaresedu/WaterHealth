# WaterHealth — API (qualidade da água em rios)

Back-end em **Node.js 20+**, **Express** e **MySQL 8**, com arquitetura em camadas (routes → controllers → services → repositories). Medidas de parâmetros **sempre** na tabela `resultados_parametros` (modelo EAV), nunca como colunas em `coletas`.

## Banco de dados

1. Crie o banco: `CREATE DATABASE waterhealth CHARACTER SET utf8mb4;`
2. Aplique o schema: `mysql -u ... -p waterhealth < database/schema.sql`
3. (Opcional) Seed de parâmetros e IQA de exemplo: `mysql -u ... -p waterhealth < database/seed.sql`

### Tabelas principais

- **rios** — corpos hídricos
- **pontos_coleta** — localização (lat/lng) e vínculo ao rio
- **coletas** — amostra em uma data, por ponto
- **parametros** — catálogo (nome, chave, unidade)
- **resultados_parametros** — uma linha por medida
- **iqa_pesos / iqa_faixas** — configuração do cálculo de IQA (versão 1 de exemplo no seed)

## Configuração

Copie [`.env.example`](./.env.example) para `.env` e ajuste credenciais MySQL. `REDIS_URL` é opcional (cache cai em memória se vazio).

## Comandos

```bash
npm install
npm start
# ou desenvolvimento com --watch
npm run dev
```

### Importar planilha (ETL)

Planilha **.xlsx** ou **.csv** com:

- Colunas de contexto: `rio`, `ponto`, `Data` (ou mapeadas em [config/etlColumnMap.json](./config/etlColumnMap.json)), `lat`/`lng`
- Demais colunas com cabeçalho textual: tratadas como **parâmetros** (nome + valores numéricos)

```bash
npm run import -- --file ./data/amostra.csv
```

A importação roda em **uma transação**; coletas com mesmo ponto+data reutilizam a linha e atualizam resultados (upsert).

## Autenticação

Após `auth_migration.sql` e `npm run seed:admin`:

| Método | Rota | Descrição |
|--------|------|-----------|
| POST | `/api/auth/login` | Login (email/senha) |
| POST | `/api/auth/refresh` | Renovar access token |
| GET | `/api/auth/me` | Usuário atual (Bearer) |

Rotas `/api/*` (exceto `/api/public/*`) exigem header `Authorization: Bearer <token>`.

## API (prefixo `/api`)

Respostas: `{ "success": true, "data": ... }` ou `{ "success": false, "message": "...", "code": "..." }`. Listas paginadas: `?page=1&limit=20` e `data.meta`.

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | `/health` | Healthcheck (inclui ping ao MySQL) |
| GET | `/api/dashboard/overview` | KPIs e gráficos do dashboard |
| GET | `/api/alertas` | Alertas por limiar |
| POST | `/api/import/validate` | Validar planilha (admin) |
| POST | `/api/import/upload` | Importar planilha (admin) |
| GET | `/api/pontos/:id/overview` | Detalhe enriquecido do ponto |
| GET | `/api/comparativo` | Séries comparativas |
| GET | `/api/relatorios/preview` | Preview de relatório |
| POST | `/api/relatorios/export` | Export CSV/XLSX |
| GET | `/api/public/mapa` | Mapa público (sem auth) |
| GET | `/api/rios` | Lista rios |
| GET | `/api/rios/:id` | Detalhe do rio |
| GET | `/api/rios/:id/pontos` | Pontos do rio |
| GET | `/api/pontos` | Filtros: `rioId`, `minLat`, `maxLat`, `minLng`, `maxLng` |
| GET | `/api/pontos/:id` | Detalhe do ponto |
| GET | `/api/pontos/:id/coletas` | Coletas do ponto |
| GET | `/api/coletas` | Filtros: `dataInicio`, `dataFim`, `rioId`, `pontoId` |
| GET | `/api/coletas/:id` | Detalhe da coleta |
| GET | `/api/coletas/:id/resultados` | Medidas (EAV) da coleta |
| GET | `/api/parametros` | Catálogo de parâmetros |
| GET | `/api/indicadores` | Agregados e série mensal |
| GET | `/api/indicadores/iqa` | IQA por coleta (query: `dataInicio`, `dataFim`, `rioId`, `pontoId`, `versao`) |
| GET | `/api/mapa` | GeoJSON (FeatureCollection) com médias por ponto |
| GET | `/api/indicadores/mapa` | Idem a `/api/mapa` |

### Exemplos (curl)

**Coletas com filtro de período**

```http
GET /api/coletas?dataInicio=2024-01-01&dataFim=2024-12-31&page=1&limit=10
```

Exemplo de resposta resumida:

```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "ponto_coleta_id": 1,
        "data_coleta": "2024-01-15T03:00:00.000Z",
        "observacoes": null,
        "ponto_identificador": "PC-01",
        "rio_id": 1,
        "rio_nome": "Rio Tietê"
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 1, "totalPages": 1 }
  }
}
```

**Resultados de uma coleta**

```http
GET /api/coletas/1/resultados
```

```json
{
  "success": true,
  "data": {
    "coleta": { "id": 1, "data_coleta": "...", "ponto": "PC-01", "rio": "Rio Tietê" },
    "resultados": [
      {
        "id": 1,
        "coleta_id": 1,
        "parametro_id": 1,
        "valor": "7.20000000",
        "parametro_nome": "pH",
        "parametro_chave": "ph",
        "unidade": "unid."
      }
    ]
  }
}
```

**Indicadores (dashboards)**

```http
GET /api/indicadores?dataInicio=2024-01-01&rioId=1
```

**IQA**

```http
GET /api/indicadores/iqa?dataFim=2024-12-31&pontoId=1
```

**Mapa**

```http
GET /api/mapa?rioId=1&dataInicio=2024-01-01&dataFim=2024-12-31
```

## Estrutura de pastas

- `src/config` — env, pool MySQL, logger, cache opcional
- `src/controllers` / `src/services` / `src/repositories`
- `src/routes` — apenas roteamento
- `src/etl` — importação de planilhas
- `database` — `schema.sql`, `seed.sql`
- `scripts/import.js` — CLI de import

## IQA

O seed define faixas e pesos de **demonstração** (tabela `iqa_faixas` / `iqa_pesos`, `versao = 1`). Ajuste os valores e pesos no banco para refletir a metodologia legalmente aplicável na sua região.

## Licença

Uso interno do projeto WaterHealth.
