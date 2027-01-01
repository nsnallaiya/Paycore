# PayCore API Contract Baseline

**Version:** 0.1.0 — Engineering draft  
**Author:** Nallaiya Rajkumar S  
**Status:** Proposed; see openapi.yaml  
**Linear:** PAY-4 (PC-003)

## Contract conventions

- Base path: /api/v1.
- JSON request/response bodies, UTF-8.
- OAuth 2.0 / OpenID Connect bearer access tokens.
- Tenant context is derived from authenticated claims and authorised membership; a client-supplied tenant ID never overrides server authorisation.
- Opaque UUID resource IDs.
- Business dates use ISO 8601 YYYY-MM-DD; instants use RFC 3339 UTC.
- Money is represented as decimal strings with ISO currency code, avoiding JSON floating-point ambiguity.
- Cursor pagination uses limit and cursor; responses expose nextCursor.
- Mutating requests use Idempotency-Key where retries could duplicate work.
- Responses include requestId. Errors expose stable machine-readable codes and safe messages.
- Additive evolution within v1; breaking changes require a new major path.

## Initial endpoint catalogue

| Method | Path | Purpose |
|---|---|---|
| GET | /employees | Search employee master |
| POST | /employees | Create person and employment |
| GET | /employees/{employeeId} | Read employee |
| PATCH | /employees/{employeeId} | Update permitted employee fields |
| POST | /employees/{employeeId}/assignments | Add effective-dated assignment |
| POST | /employees/{employeeId}/compensation | Add effective-dated compensation |
| GET | /payroll/periods | List payroll periods |
| POST | /payroll/runs | Create a payroll run |
| GET | /payroll/runs/{runId} | Read run state and summary |
| POST | /payroll/runs/{runId}/stage | Stage and snapshot inputs |
| POST | /payroll/runs/{runId}/calculate | Start partitioned calculation |
| POST | /payroll/runs/{runId}/reconcile | Run reconciliation gates |
| POST | /payroll/runs/{runId}/approve | Approve with authorised role |
| POST | /payroll/runs/{runId}/finalise | Finalise and seal after gates |
| POST | /migrations | Create migration job |
| POST | /migrations/{jobId}/validate | Validate and profile source data |
| POST | /migrations/{jobId}/approve | Approve mapping/import |
| POST | /migrations/{jobId}/execute | Execute controlled import |
| POST | /intelligence/comparisons | Create payroll comparison |
| GET | /intelligence/comparisons/{comparisonId} | Read comparison summary |
| GET | /intelligence/findings | Search findings |

## Payroll run lifecycle

draft → staged → calculating → calculated → reconciling → awaiting_approval → approved → finalised → sealed.

The API enforces transitions server-side. A generic update cannot set approved, finalised or sealed. Approval and finalisation are separate privileged operations. Finalisation is blocked unless partitions, reconciliation and approval gates pass.

## Error envelope

    {
      "error": {
        "code": "VALIDATION_FAILED",
        "message": "One or more fields failed validation.",
        "details": [
          {
            "field": "employment.hireDate",
            "code": "DATE_OUT_OF_RANGE",
            "message": "The hire date is invalid for this operation."
          }
        ]
      },
      "requestId": "req_example"
    }

Common codes: VALIDATION_FAILED, NOT_FOUND, FORBIDDEN, CONFLICT, IDEMPOTENCY_KEY_REUSED, INVALID_STATE_TRANSITION, RECONCILIATION_FAILED, RATE_LIMITED, INTERNAL_ERROR.

## Security

Enforce object-level authorisation on every request. Apply role and attribute checks to payroll approval, finalisation, statutory export and PII access. Never expose raw statutory identifiers in general employee responses. Audit sensitive reads and all mutations. Apply request size limits, rate limits and safe validation. Do not place secrets or production employee data in examples or source control.
