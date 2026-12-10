# HydroMetric (WaterHealth)

Plataforma de monitoramento da qualidade da água: API Node.js + frontend React.

## Pré-requisitos

- Node.js 20+
- MySQL 8

## Banco de dados

```bash
mysql -u root -p -e "CREATE DATABASE waterhealth CHARACTER SET utf8mb4;"
```

No PowerShell, use pipe em vez de `<`:

```powershell
Get-Content services/database/schema.sql | mysql -u root -p waterhealth
Get-Content services/database/seed.sql | mysql -u root -p waterhealth
Get-Content services/database/auth_migration.sql | mysql -u root -p waterhealth
```

## API (`services/`)

```bash
cd services
cp .env.example .env
npm install
npm run seed:admin
npm run dev
```

API em `http://localhost:3000`. Login padrão: `admin@hydrometric.local` / `Admin@123`.

## Frontend (`web/`)

```bash
cd web
npm install
npm run dev
```

UI em `http://localhost:5173` (proxy `/api` → backend).

## Funcionalidades

- Dashboard com KPIs, alertas e gráficos
- Mapa GIS com marcadores por qualidade
- Upload CSV/XLSX (admin) com validação
- Detalhe do ponto de coleta + export PDF
- Comparativo de bacias/períodos
- Relatórios CSV/XLSX e PDF no cliente
- Rede de sensores
- Visão pública em `/public` (sem login)

## Testes

```bash
cd services && npm run build
```

Testes de integração opcionais em `services/tests/` (requer MySQL configurado).
