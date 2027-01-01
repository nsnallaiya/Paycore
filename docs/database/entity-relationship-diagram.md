# PayCore Logical Entity Relationship Diagram

**Version:** 0.1.0 — draft  
**Author:** Nallaiya Rajkumar S  
**Related Linear task:** PAY-4 (PC-003)

The diagram shows the principal relationships. It is logical, not a final physical schema. All tenant-owned entities carry tenant_id. Composite tenant-aware foreign keys are required where shown in the database specification.

```mermaid
erDiagram
  TENANT ||--o{ LEGAL_ENTITY : owns
  TENANT ||--o{ PERSON : contains
  TENANT ||--o{ PAYROLL_AREA : configures
  LEGAL_ENTITY ||--o{ EMPLOYMENT : employs
  PERSON ||--o{ EMPLOYMENT : has
  LEGAL_ENTITY ||--o{ ORGANISATION_UNIT : contains
  ORGANISATION_UNIT ||--o{ ORGANISATION_UNIT : parent_of
  EMPLOYMENT ||--o{ ASSIGNMENT_SLICE : assigned_through
  EMPLOYMENT ||--o{ COMPENSATION_SLICE : paid_under
  EMPLOYMENT ||--o{ STATUTORY_PROFILE_SLICE : governed_by
  LEGAL_ENTITY ||--o{ PAYROLL_AREA : runs
  PAYROLL_AREA ||--o{ PAYROLL_PERIOD : schedules
  PAYROLL_PERIOD ||--o{ PAYROLL_RUN : processed_by
  RULE_PACK_VERSION ||--o{ PAYROLL_RUN : governs
  PAYROLL_RUN ||--o{ RUN_PARTITION : split_into
  PAYROLL_RUN ||--o{ PAYROLL_RESULT : produces
  EMPLOYMENT ||--o{ PAYROLL_RESULT : receives
  PAYROLL_RESULT ||--o{ PAYROLL_COMPONENT_RESULT : explains
  WAGE_TYPE ||--o{ PAYROLL_COMPONENT_RESULT : classifies
  PAYROLL_RUN ||--o{ PAYROLL_LEDGER_ENTRY : posts
  PAYROLL_PERIOD ||--o{ PAYROLL_INPUT : receives
  EMPLOYMENT ||--o{ PAYROLL_INPUT : contributes
  EMPLOYMENT ||--o{ RETRO_CLAIM : may_trigger
  PAYROLL_PERIOD ||--o{ RETRO_CLAIM : impacted_period
  TENANT ||--o{ MIGRATION_JOB : owns
  MIGRATION_JOB ||--o{ MAPPING_VERSION : uses
  MIGRATION_JOB ||--o{ MIGRATION_ROW_RESULT : validates
  PAYROLL_PERIOD ||--o{ INTELLIGENCE_COMPARISON : compared_for
  INTELLIGENCE_COMPARISON ||--o{ INTELLIGENCE_FINDING : reports
  EMPLOYMENT ||--o{ INTELLIGENCE_FINDING : relates_to
  TENANT ||--o{ AUDIT_EVENT : records
  TENANT ||--o{ IDEMPOTENCY_RECORD : deduplicates
  TENANT ||--o{ OUTBOX_EVENT : publishes
  TENANT ||--o{ INBOX_RECEIPT : consumes
```

## Relationship and integrity notes

1. A person may have multiple employment relationships; an employment belongs to one legal entity.
2. Assignment, compensation and statutory profile are effective-dated and system-versioned. Overlap policy must be explicit per slice type.
3. Payroll results are unique per tenant, payroll run and employment.
4. A payroll run pins one immutable rule-pack version and a stable input snapshot.
5. A run is divided into retryable partitions; each partition has independent checkpoint and outcome metadata.
6. Component results provide calculation traceability from a payroll result to wage types and rule references.
7. Ledger entries are immutable after run sealing and must balance by legal entity, currency and run.
8. Migration mappings are versioned; row-level outcomes preserve source lineage and validation evidence.
9. Intelligence findings belong to a comparison and may link to an employment; source evidence is retained by secure object reference.
10. Audit and idempotency records are tenant-scoped. Cross-tenant references must be rejected.

## Review items

- Confirm whether a person can be shared across legal entities within one tenant, and whether duplicate identity resolution is required.
- Define whether payroll area belongs directly to legal entity or can span multiple legal entities in a country-specific operating model.
- Define explicit effective-date overlap constraints for assignment and compensation.
- Decide whether ledger entries are stored per employee result, aggregated posting batch, or both.
- Define lifecycle and retention for migration source objects and payroll calculation evidence.
