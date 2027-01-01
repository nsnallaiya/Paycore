# PayCore Target Architecture Overview

**Status:** Proposed baseline — requires engineering review  
**Author:** Nallaiya Rajkumar S

## 1. Logical architecture

### Experience and control plane
- Responsive web application / PWA.
- API gateway and identity integration.
- Tenant, organisation and payroll configuration.
- Workflow orchestration, approvals and payroll control.
- Audit and operational administration.

### Domain engines
- Employee and employment master.
- Canonical data model and validation.
- Rules engine and deterministic payroll calculation kernel.
- Payroll run, retro and ledger.
- Universal migration.
- Payroll intelligence and reconciliation.
- Reporting and external integration.

### Execution plane
Separate horizontally scalable worker pools:
- Payroll calculation workers.
- Migration and validation workers.
- Intelligence and comparison workers.
- Reporting and export workers.

Workers should be stateless where possible, process bounded partitions, checkpoint progress and use idempotency keys.

## 2. Million-employee scale requirement

The design target is both:
- One million active employee master records in one enterprise.
- One million employees processed in a single enterprise payroll cycle.

A possible initial logical partitioning model is 100 partitions of 10,000 employees. This is illustrative, not a fixed deployment prescription. Worker count and partition sizing must be established by representative benchmarks.

Required patterns:
- Bulk reads and writes; avoid per-employee network/database calls.
- Stable partition keys and deterministic work assignment.
- Checkpoint, retry and failure isolation.
- Idempotent processing and unique business keys.
- Database indexing and partitioning based on measured access patterns.
- Payroll stage, validate, reconcile, approve, then finalise/seal.
- Separate queues and resource pools for payroll, migration, intelligence and reporting.
- Progressive tests from 1,000 to 1,000,000 employees.

No runtime SLA or hardware sizing is approved until benchmark evidence exists.

## 3. Data and consistency

- PostgreSQL is the proposed transactional system of record.
- Object storage is proposed for large uploaded files and generated artefacts.
- A message broker/workflow engine may coordinate long-running and retryable work.
- Use transactional outbox/inbox patterns where database changes and event publication must remain consistent.
- Payroll results and ledger entries require strong transactional integrity and immutable audit evidence.
- Analytical dashboards may use asynchronously updated read models.

## 4. Security boundaries

- Tenant isolation enforced server-side and tested.
- OIDC-based authentication and role/attribute-based authorisation.
- Encryption in transit and at rest.
- Secrets stored outside source control.
- Least privilege, privileged-operation audit and data retention controls.
- No real employee or payroll data in public repository fixtures.

## 5. Proposed technology candidates

TypeScript, React/Vite, Node.js API, PostgreSQL, object storage, a message broker, workflow orchestration, OIDC, Docker/Kubernetes and OpenTelemetry are candidates. Final choices require ADRs and proof-of-concept validation.

## 6. Important boundary

This is a target architecture, not a claim that the production platform already exists. Implementation must follow approved specifications, code review, automated tests and release gates.
