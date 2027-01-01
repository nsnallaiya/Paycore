# PayCore Database Design Specification

**Version:** 0.1.0 — Engineering draft  
**Author:** Nallaiya Rajkumar S  
**Status:** Proposed; requires engineering, security and architecture review  
**Linear:** PAY-4 (PC-003)

## 1. Purpose and scale targets

This design covers the employee master, payroll processing, migration and payroll intelligence domains. It targets one million active employee master records and one million employees in a single enterprise payroll cycle, across multiple legal entities, payroll areas and countries. These are design targets, not measured performance claims.

## 2. Database conventions

PostgreSQL is the proposed transactional system of record. Use UUID primary keys; tenant-scoped unique keys; timestamptz for instants; date for business-effective dates; numeric for all monetary values; ISO currency and country codes; and UTC storage with an IANA timezone per legal entity/payroll area. Effective periods are half-open: valid_from inclusive and valid_to exclusive. Bi-temporal records also retain system time (recorded_at and superseded_at). Never use binary floating point for payroll money.

JSONB is appropriate for source payloads, extensible metadata and versioned rule definitions, but not as a substitute for relational fields requiring constraints, joins or reporting.

## 3. Core entities

### Tenant and organisation
- tenant: id, tenant_key, name, status, created_at, updated_at.
- legal_entity: id, tenant_id, entity_code, legal_name, country_code, base_currency, timezone, status. Unique tenant_id + entity_code.
- organisation_unit: id, tenant_id, legal_entity_id, parent_id, unit_type, unit_code, name, valid_from, valid_to.
- payroll_area: id, tenant_id, legal_entity_id, area_code, country_code, currency_code, frequency, timezone, status. Unique tenant_id + legal_entity_id + area_code.
- payroll_period: id, tenant_id, payroll_area_id, period_code, period_start, period_end, pay_date, status. Unique tenant_id + payroll_area_id + period_code; period_start must not exceed period_end.

### Person and employment
- person: id, tenant_id, person_number, given_name, middle_name, family_name, preferred_name, date_of_birth, created_at, updated_at. Unique tenant_id + person_number. Sensitive fields require encryption/tokenisation and restricted access.
- employment: id, tenant_id, person_id, legal_entity_id, employment_number, hire_date, termination_date, employment_status. Unique tenant_id + legal_entity_id + employment_number.
- assignment_slice: id, tenant_id, employment_id, valid_from, valid_to, recorded_at, superseded_at, position_code, job_code, department_id, location_id, cost_centre_id, manager_employment_id, employment_type, work_schedule_id.
- compensation_slice: id, tenant_id, employment_id, valid_from, valid_to, recorded_at, superseded_at, currency_code, pay_frequency, annual_salary, hourly_rate, pay_group, reason_code.
- statutory_profile_slice: id, tenant_id, employment_id, country_code, valid_from, valid_to, recorded_at, superseded_at, profile_type, encrypted_value_ref, verification_status. Prefer tokenised/encrypted references over raw government identifiers.

Correct historical facts by superseding the prior system-time version and inserting a new version. Domain validation must prevent overlapping effective slices where overlap is not permitted.

### Payroll configuration
- wage_type: id, tenant_id, country_code, code, name, category, currency_policy, tax_treatment_ref, active. Unique tenant_id + country_code + code.
- rule_pack_version: id, tenant_id, country_code, pack_key, version, effective_from, effective_to, status, content_hash, created_by, approved_by, approved_at. Versions are immutable; production runs bind to approved versions.
- payroll_input: id, tenant_id, employment_id, payroll_period_id, input_type, source_system, source_record_key, quantity, rate, amount, currency_code, effective_date, payload_ref, idempotency_key, status. Enforce unique source/idempotency keys.

### Payroll execution and accounting
- payroll_run: id, tenant_id, payroll_period_id, run_number, run_type, status, rule_pack_version_id, input_snapshot_ref, started_at, completed_at, approved_by, approved_at, sealed_at, created_by.
- run_partition: id, tenant_id, payroll_run_id, partition_key, range_start, range_end, status, attempt, checkpoint, input_count, success_count, error_count, started_at, completed_at, worker_id. Unique tenant_id + payroll_run_id + partition_key.
- payroll_result: id, tenant_id, payroll_run_id, employment_id, payroll_period_id, currency_code, gross_amount, deduction_amount, employer_contribution_amount, net_amount, calculation_hash, status, created_at. Unique tenant_id + payroll_run_id + employment_id.
- payroll_component_result: id, tenant_id, payroll_result_id, wage_type_id, sequence, quantity, rate, base_amount, calculated_amount, currency_code, rule_reference, explanation_code, calculation_trace_ref. Unique tenant_id + payroll_result_id + sequence.
- payroll_ledger_entry: id, tenant_id, payroll_run_id, payroll_result_id, legal_entity_id, account_code, cost_centre_code, currency_code, debit_amount, credit_amount, posting_date, entry_type, created_at. Amounts are non-negative and exactly one side is positive. Balance by legal entity, currency and run before finalisation.
- retro_claim: id, tenant_id, employment_id, source_event_id, change_effective_date, detected_at, impact_from_period_id, impact_to_period_id, status, reason_code, created_at.
- payroll_control: id, tenant_id, payroll_period_id, control_state, locked_by, locked_at, released_by, released_at, version. Domain service enforces legal state transitions and audits each transition.

Payroll run states: draft, staged, calculating, calculated, reconciling, awaiting_approval, approved, finalised, sealed, failed, cancelled. A sealed run is immutable; corrections use a new adjustment or retro run.

### Universal migration
- migration_job: id, tenant_id, source_system, source_format, file_object_ref, file_checksum, status, created_by, created_at, started_at, completed_at, row_count, accepted_count, rejected_count.
- mapping_version: id, tenant_id, migration_job_id, mapping_key, version, source_schema_hash, target_schema_version, mapping_definition, status, approved_by, approved_at. Mapping versions are immutable once approved.
- migration_row_result: id, tenant_id, migration_job_id, source_row_number, source_record_key, outcome, error_codes, canonical_payload_ref, target_record_ref, created_at. Unique tenant_id + migration_job_id + source_row_number.

### Payroll Intelligence
- intelligence_comparison: id, tenant_id, source_system, payroll_period_id, source_file_ref, rule_pack_version_id, status, started_at, completed_at, matched_count, variance_count, unmatched_count.
- intelligence_finding: id, tenant_id, comparison_id, employment_id, finding_code, severity, component_code, source_amount, recalculated_amount, variance_amount, currency_code, root_cause_code, explanation, evidence_ref, status, created_at.

### Cross-cutting
- audit_event: id, tenant_id, actor_id, action, resource_type, resource_id, occurred_at, correlation_id, source_ip_ref, before_hash, after_hash, metadata. Append-only privileges; consider tamper-evident chaining or external immutable storage.
- idempotency_record: id, tenant_id, scope, idempotency_key, request_hash, response_status, response_ref, created_at, expires_at. Unique tenant_id + scope + idempotency_key. Reuse with a different request hash is a conflict.
- outbox_event and inbox_receipt: transactional event publication and consumer deduplication; unique event IDs per tenant and consumer.

## 4. Index and partition strategy

Initial indexes:
- Tenant-prefixed unique indexes for employee, employment, payroll area and period keys.
- assignment_slice and compensation_slice on tenant_id, employment_id, valid_from, valid_to.
- payroll_result unique on tenant_id, payroll_run_id, employment_id.
- run_partition on tenant_id, payroll_run_id, status.
- payroll_input on tenant_id, payroll_period_id, employment_id.
- intelligence_finding on tenant_id, comparison_id, severity, status.
- audit_event on tenant_id, occurred_at, resource_type.

Start with tenant-aware indexes and measured query plans. Consider range partitioning high-volume append-heavy tables by payroll period/date. Consider tenant sharding only after workload measurements justify it. Define retention, archival and partition maintenance before production.

## 5. Transactions and consistency

- Employee changes and audit events commit atomically.
- A payroll run pins immutable rule-pack versions and input snapshots.
- Workers write bounded partitions with stable idempotency keys.
- Retry cannot duplicate employee results or ledger entries.
- Finalisation requires all partitions complete, blocking errors resolved, reconciliations passed and approval present.
- Sealing prevents mutation of results and ledger.
- Publish external events through an outbox; consumers deduplicate through inbox receipts.
- Payroll and ledger state transitions are strongly consistent; analytical read models may be eventually consistent.

## 6. Open architecture decisions

UUID generation policy; tenant isolation enforcement (RLS and/or application checks); effective-date overlap constraints; PII encryption and key management; retention and physical partitioning; event broker and workflow orchestration; data residency and customer-managed keys.

## 7. Acceptance checklist for PC-003

- [ ] ERD covers domains and tenant boundaries.
- [ ] SQL migration creates schema, constraints and indexes.
- [ ] Indexes are justified by representative query patterns.
- [ ] OpenAPI covers employee, payroll, migration and intelligence operations.
- [ ] Error, pagination, versioning and idempotency conventions are documented.
- [ ] Security review covers PII, tenant isolation and audit immutability.
- [ ] Contract tests validate representative payloads.
- [ ] Engineering reviewers approve the design.
