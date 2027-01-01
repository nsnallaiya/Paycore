# Engineering Workflow and Definition of Done

**Author:** Nallaiya Rajkumar S

## Systems of record

- **GitHub:** source code, specifications, ADRs, test evidence and release artefacts.
- **Linear:** task status, dependencies, ownership, acceptance criteria and project progress.
- **PayCore Control Centre:** planned dashboard that aggregates GitHub and Linear data; it must not become a competing source of truth.

## Task lifecycle

1. Backlog / unstarted.
2. Ready when dependencies and inputs are satisfied.
3. In progress when work begins.
4. In review when deliverables and evidence are available.
5. Completed only after acceptance criteria are met and the required reviewer approves.

Creating a document or code file does not by itself complete a task.

## Definition of Done

A task is complete when:
- All acceptance criteria are addressed.
- Artefacts are committed to GitHub.
- Automated tests or validation evidence are attached where applicable.
- Security, privacy and compliance implications are reviewed.
- Relevant architecture decisions are recorded.
- Linear contains links to the commit, pull request or document.
- Required human approval is recorded.

## Automation policy

Automation may:
- Detect newly completed dependencies.
- Recommend or prepare the next eligible task.
- Run tests and validation.
- Update task metadata when evidence is available.
- Link commits, pull requests and documents.

Automation must not:
- Mark payroll, statutory, security or production-release work complete without required approval.
- Merge protected changes or deploy production without an explicit release gate.
- infer that a task is complete merely because an artefact exists.

## Repository conventions

- Use feature branches and pull requests for substantive changes.
- Keep commits focused and descriptive.
- Add tests with implementation.
- Do not commit secrets, credentials, real employee data or payroll files.
- Keep generated build output out of source unless intentionally required.
