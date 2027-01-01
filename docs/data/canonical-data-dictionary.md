# PayCore Canonical Data Dictionary — Initial Domain Glossary

**Version:** 0.1.0 — draft  
**Author:** Nallaiya Rajkumar S  
**Related Linear task:** PAY-5 (PC-004)

This is the initial domain dictionary. Exact field-level schemas will be versioned separately under the canonical interchange schema.

## 1. Identity and organisation

| Concept | Definition | Key rules |
|---|---|---|
| Tenant | Customer security and configuration boundary | Tenant context is server-authorised; never trusted from an unverified request field |
| Person | Natural person identity record | May have more than one employment where permitted; sensitive identity data restricted |
| Employment | Legal employment relationship | Belongs to one person and one legal entity |
| Legal entity | Registered employer/payroll legal boundary | Has country, base currency and timezone |
| Organisation unit | Department, location, division or cost centre hierarchy node | Effective-dated; parent must be within tenant |
| Assignment | Employment's organisational/job placement for a date range | Effective-dated and historically traceable |

## 2. Employee and pay facts

| Concept | Definition | Key rules |
|---|---|---|
| Compensation | Pay basis and frequency for an employment | Currency explicit; effective-dated; monetary values decimal |
| Statutory profile | Country-specific eligibility and statutory identity references | Store minimum necessary data; encrypt/tokenise sensitive identifiers |
| Work schedule | Contractual working pattern used by time/pay calculations | Versioned/effective-dated where changes affect results |
| Payroll input | Normalised attendance, time, variable pay or adjustment input | Source lineage and idempotency key required |
| Wage type | Classified earning, deduction, employer contribution or informational item | Country and tenant scope; stable code and effective treatment |

## 3. Payroll execution

| Concept | Definition | Key rules |
|---|---|---|
| Payroll area | Group of employees processed under a payroll calendar and rules | Country, currency, frequency and timezone explicit |
| Payroll period | Defined processing interval and pay date | Belongs to a payroll area |
| Rule pack version | Immutable approved set of calculation/statutory rules | Run pins exact version and content hash |
| Payroll run | Controlled calculation instance for a period | Explicit lifecycle; approval separate from calculation |
| Run partition | Bounded independently retryable unit of work | Stable partition key, checkpoint and attempt count |
| Payroll result | Employee-level gross, deductions, employer contributions and net | Unique per employee per run |
| Component result | Traceable wage-type calculation line | Preserve rule reference, explanation and calculation evidence |
| Payroll ledger entry | Debit/credit posting generated from payroll | Must balance; sealed results are immutable |
| Retro claim | Change that may require prior-period recalculation | Track impact periods and reason/source event |
| Payroll control | Period lock/release and processing gate | State transitions authorised and audited |

## 4. Migration and intelligence

| Concept | Definition | Key rules |
|---|---|---|
| Migration job | Controlled import/conversion process | File checksum, counts, status and actor recorded |
| Mapping version | Approved mapping from source layout to canonical schema | Immutable after approval; AI suggestions require human approval |
| Migration row result | Per-source-row validation/import outcome | Retain row lineage and structured error codes |
| Intelligence comparison | Comparison of source payroll with independent PayCore calculation | Pin period, source evidence and rule version |
| Intelligence finding | Classified discrepancy or anomaly | Explainable evidence, severity and root-cause classification |

## 5. Shared data semantics

- **Identifiers:** UUID for internal entity IDs; business identifiers are tenant-scoped strings and are not assumed globally unique.
- **Dates:** business-effective dates are ISO dates. Instants are UTC RFC 3339 timestamps.
- **Effective intervals:** start inclusive, end exclusive; null end means open-ended.
- **Money:** decimal string at API boundary and PostgreSQL numeric internally, always paired with ISO currency code.
- **Quantities/rates:** decimal precision is defined by the unit and jurisdiction; never binary float in payroll calculations.
- **Country/currency:** ISO 3166-1 alpha-2 and ISO 4217 codes.
- **Time zones:** IANA identifiers, not fixed UTC offsets.
- **Lineage:** imported or derived facts should retain source system, source record key, source file/object reference, mapping version and transformation version where relevant.
- **Temporal history:** business validity and system recording time are separate dimensions.
- **Privacy:** statutory identifiers, bank details, date of birth and other sensitive fields require purpose limitation, least privilege, encryption/tokenisation and jurisdictional retention rules.

## 6. Canonical interchange schema direction

Schema identifier: `paycore.canonical.v1`.

Proposed top-level resource families:
- `person`
- `employment`
- `assignment`
- `compensation`
- `statutoryProfile`
- `workSchedule`
- `payrollInput`
- `payrollResult`
- `payrollComponent`
- `sourceLineage`

Each canonical payload must declare schema version, source system where applicable, tenant-scoped business keys, effective date semantics and validation outcome. Unknown source fields should be retained in a controlled extension area with provenance, not silently discarded.

## 7. Decisions to close in PC-004

- Canonical identity and rehire model.
- Multi-country employment and concurrent employment rules.
- Effective-dating and correction semantics.
- Country extension strategy for statutory profiles.
- Canonical wage-type taxonomy and mapping to source wage codes.
- Currency conversion policy and rounding precision by calculation stage.
- Data minimisation, encryption and retention classification.
