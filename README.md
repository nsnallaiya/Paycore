# PayCore — Next Gen Payroll Intelligence

**Product owner / author:** Nallaiya Rajkumar S  
**Project tracking:** Linear — Paycore team  
**Repository:** nsnallaiya/Paycore

PayCore is an enterprise payroll platform designed around three independently valuable engines:

1. **Payroll Intelligence Engine** — independent payroll recalculation, reconciliation, anomaly detection and explainable root-cause analysis.
2. **Universal Data Migration Engine** — multi-format ingestion, mapping, transformation, validation, reconciliation and controlled import.
3. **Core Payroll Processing Engine** — gross-to-net payroll, country localisation, retroactive processing, payroll controls, statutory outputs, integrations and reporting.

## Product principles

- India-first statutory localisation, with country-by-country expansion.
- Multi-tenant SaaS and customer-managed deployment from a shared codebase.
- Design for one million active employee master records and one million employees in a single payroll cycle.
- Deterministic payroll calculations using precise decimal arithmetic.
- AI may assist with profiling, mapping and explanations; it must not silently approve payroll rules, mappings or financial results.
- Immutable payroll run evidence, traceability, approvals and reproducibility.
- A task is complete only when its acceptance criteria have evidence and are reviewed.

## Architecture direction

The proposed baseline is a modular control plane with independently scalable worker pools for payroll, migration, intelligence and reporting. PostgreSQL is the system-of-record candidate; object storage holds large source files and generated artefacts; messaging/workflow infrastructure coordinates long-running jobs. Technology choices remain subject to architecture decision records (ADRs).

See:
- [Product and architecture documentation](docs/README.md)
- [Engineering workflow](docs/engineering-workflow.md)
- [Architecture overview](docs/architecture-overview.md)
- [Decision records](docs/adr/README.md)

## Project tracking

Linear project: **PayCore — Next Gen Payroll Intelligence**  
Team: **Paycore** (key: `PAY`)  
Current engineering task: **PAY-4 — PC-003 Database design and API contract specification**.

## Repository layout

```text
.
├── apps/                 # Web app, API and worker applications (planned)
├── packages/             # Shared domain, payroll and integration packages (planned)
├── docs/
│   ├── adr/              # Architecture decision records
│   ├── product/          # Product requirements and specifications
│   ├── architecture/     # Architecture and engineering blueprints
│   └── engineering-workflow.md
├── infra/                # Infrastructure and deployment definitions (planned)
└── tests/                # Cross-package and performance tests (planned)
```

## Status

This repository is the project source-of-truth location. The architecture and application structure are being established incrementally. Do not treat planned components as implemented until code and automated tests demonstrate them.
