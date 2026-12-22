# NW Scheduler → BOE Hub: conversion and import guide
**Established:** 2026-12-22 | BOE Hub B04 | Repository: `ErikEhresman-ST1987/congrgation`

## Purpose and operator workflow
The secretary maintains the congregation's organizational copy in BOE Hub, including importing the NW Scheduler roster. After reviewing the results, he uses **Data → Save / Email Backup** for his own independent recovery file and **Data → Send Update** to distribute the complete BOE Hub information by approved internal Exchange email. Other brothers save the attachment to Files and use **Data → Receive Update**. This replaces their local organizational information across all four sections, after confirmation; it is not a merge. No new authority, account, server, API connection or synchronization is required.

NW Scheduler import files are different from BOE Hub backups and email updates. A roster file must be opened from **Duties → Import NW Scheduler Duties**. Do not select it under Data → Receive Update or Restore Backup. The secretary alone needs the NW conversion workflow as an organizational practice, not an app-enforced permission.

## Proven source report
In NW Scheduler, use **Printing → Save, Print & Email Reports → Duties → Duties Person List**. Save a text-based PDF, preferably the same landscape, single-page English report template used for B04. This is the list of people approved for each duty, not the dated Duties Schedule. Official [Duties reports](https://nwscheduler.com/how-to/schedules-and-reports/duties-schedules-and-reports/) and [report saving instructions](https://nwscheduler.com/how-to/printing-and-reports/save-and-print/) describe those options.

The representative December 2026 report had nine duty columns, eight populated, one empty, and a printed count at the bottom of each column. The conversion extracted 101 duty/person pairs across 22 distinct people. Each printed column count matched its extracted count. A brother may appear in several duty columns; that is expected and is **not** a duplicate. The actual PDF, names, and resulting JSON are private, not repository assets.

## Repeatable conversion
### Option A — ChatGPT-assisted (normal iPhone/iPad workflow)
1. Export the narrow report from NW Scheduler. Do not send a member database or general backup. Keep confidential data out of the BOE Hub workflow; use only information approved for the intended recipients and processing method.
2. Provide the report privately to ChatGPT (or use a redacted copy to develop new conversions). Ask it to follow this guide and use the committed converter, not reconstruct names from a flat screenshot or guess missing values.
3. Request a dedicated BOE Hub NW duties JSON file, along with the per-column validation results. The resulting file is returned privately, never committed to the repository.
4. Save the JSON to Files. Open your existing installed BOE Hub and save an independent backup before importing.
5. Tap **Duties → Import NW Scheduler Duties**, select the JSON file, review the counts and proposed additions/removals, then confirm.
6. Inspect duty groups and spot-check names against the source. If something is wrong, use Data → Restore Previous Copy or your independent backup. After verification, distribute the full BOE Hub update, not the conversion file.

A reusable request:

> Convert this NW Scheduler Duties Person List PDF using the documented BOE Hub NW Scheduler workflow and the existing `boe-hub/tools/convert-nw-duties.py` converter. Validate each duty column against the printed totals, reject unfamiliar layouts or mismatches, and return only a private, version-compatible NW duties JSON import file and a count summary. Do not upload actual organizational information to GitHub or create a full backup/update file.

### Option B — Run the existing converter locally
The deterministic converter is [tools/convert-nw-duties.py](tools/convert-nw-duties.py). It requires Python 3 and the `pdfplumber` package. From a local clone of the repository:

```sh
python -m pip install pdfplumber
python boe-hub/tools/convert-nw-duties.py "/private/path/Duties Person List.pdf" "/private/path/BOE-Hub-NW-Duties.json"
```

Paths are illustrative: use an existing private folder outside the Git checkout (and a new output filename). The converter opens output exclusively to avoid overwriting files; an existing output path will fail. It does not contact NW Scheduler or a server. The operator may use the ChatGPT-assisted option instead of installing Python.

## What the converter actually does
- Confirms one page and the exact report title in the extractable text.
- Uses PDF line geometry, not arbitrary spaces in the extracted text, to locate the three broad horizontal boundaries and internal vertical duty-column dividers.
- Crops each column independently: header, named people, printed numeric count. Wrapped titles are joined with spaces; roster entries are read one line at a time.
- Validates every count, nonempty heading, distinct normalized names within each duty, distinct headings and string length. The current geometry contract expects 2–30 columns; an empty individual column is valid but an entirely empty roster is rejected.
- Reads the printed report date if it matches the supported year/month/day format; otherwise reportDate is null. Conversion time is separate.
- Writes the versioned JSON only after validation. Unrecognized layout, image-only PDF, multipage report, wrapped-person name/count discrepancy, or duplicate heading/name requires manual review or a separately tested converter revision. There is no OCR or generic table interpretation fallback.

### Packet contract (fictional example, not congregation data)
```json
{
  "app": "boe-hub",
  "formatVersion": 1,
  "kind": "nw-duties",
  "createdAt": "2026-12-22T16:00:00Z",
  "sourceReport": "Duties Person List",
  "reportDate": "2026-12-22",
  "groups": [
    {"duty": "Example duty A", "people": ["Example Brother 1", "Example Brother 2"]},
    {"duty": "Example duty B", "people": ["Example Brother 2"]},
    {"duty": "Unused example duty", "people": []}
  ]
}
```

Import validator and planner: [nw-duties.js](nw-duties.js). The packet is neither the application's local-storage schema nor an email-update/backup envelope. Do not change formatVersion, sourceReport, or kind to persuade another importer to accept a file.

## Import semantics and safety
- The importer validates the source envelope, report date, field types, limits and unique duty/person pairs, and prepares a preview without persisting changes. It requires explicit confirmation.
- It creates active Duty records for new pairs; normalized exact duty/name matches (whitespace, Unicode normalization, case) prevent duplication. It does not assume similar names or different duty labels are equivalent.
- Existing manually entered duties are retained, including matches; previously imported matches keep their ID, notes, date and status. Previously NW-imported entries absent in the new complete roster are removed only upon confirmation. This is a **complete roster refresh**, not a partial or append-only list. Never feed a filtered subset as though it were a full roster.
- NW-imported records use the reserved `nw-duty:` ID prefix. Other sections and manual duty records are unaffected. Data is saved through the existing validated state/recovery owner; failed saves do not activate the new state. Preserve independent backups because the automatic previous copy is only local.
- Repeated duty groups display as expandable lists. Search and full BOE Hub updates include imported records.

## Can the method work for other NW Scheduler reports?
**Yes, as a repeatable conversion architecture, not as a universal parser.** A report must have a reliable export structure, useful non-confidential fields and a defined target meaning. The existing converter and B04 importer accept only the Duties Person List layout and packet. Other formats require inspecting a representative export and a tested mapping; none below has been implemented or verified.

| NW Scheduler report | Potential BOE Hub destination | Suitability and requirements |
|---|---|---|
| Congregation Responsibilities / Congregation Responsibilities by Person | Duties (standing roles) | Strong candidate. Extract role/person pairs; independent source identity so importing this report cannot remove the approval roster. Preserve manual roles and distinguish standing roles from duty eligibility. |
| Weekend Assignments Person List | Duties, if useful as a standing eligibility reference | Similar concept; inspect actual column structure and distinguish approved eligibility from dated assignments. Separate source refresh scope. |
| Approved Assignments by Person / Approved CLM Assignments by Person | Duties only if a real organizational need exists | Broader person-based layout; may include unrelated or sensitive fields. Select only necessary approved data, and do not copy access or full person profiles. |
| Public Talk Schedule / Public Talk Assignments | Assignments or Current, selectively | Potential dated records. Map explicit date, person, title/type, and local/away context. Do not equate routine talk schedules with special/Memorial talks, nor introduce regular scheduling without an approved need. |
| Congregation Events | Current or selected Assignments | Potential event dates and titles. Handle cancellation, changes and duplicates; only import organizational events intended for the body. |
| Duties Schedule, All Assignments and Duties by Person | Potential dated Assignments, if requested | Different from the approval roster; repeated duties and meeting times require date/meeting identity. Likely unnecessary while NW Scheduler already schedules routine duties. |
| Cleaning Schedule | Hall Cleaning or relevant group app, only if separately approved | Destination differs; avoid duplicating schedules in BOE Hub without a specific use case. |
| Personal contact lists, full member exports, spiritual records, shepherding information, confidential notes or NW Scheduler backup | None | Outside BOE Hub's purpose and privacy boundary. Do not import. |

The documented reports exist in NW Scheduler; suitability and destination are design assessments, not proof of compatibility. Prefer a structured export (CSV/document) if the specific narrow report supports one reliably; official reporting pages document Document, PDF, Image and XPS, not a universal report CSV or an API. Text-based PDF with verifiable structure is a practical option. Never assume availability of a structured export without checking.

### Protocol for a future conversion
1. Define the purpose, target section and minimal allowed fields. Obtain a redacted or synthetic representative report for development where practical.
2. Inspect the actual export: headers, page structure, row/column alignment, dates, empty values, duplicated names, repeated headings, totals or stable record identifiers. Determine whether the report is a complete snapshot, filtered subset, or a dated schedule.
3. Establish deterministic extraction with explicit validations. Prefer structured fields over OCR or inference; reject contradictory counts or unfamiliar structure.
4. Define a dedicated versioned packet and distinguish provenance for each report. For any snapshot refresh remove only records from that source after preview and confirmation; do not reuse `nw-duty:` for a different source.
5. Map fields to the approved BOE Hub schema; preserve all other collections, manual entries and relevant notes. No direct writes into localStorage from a conversion tool.
6. Test with synthetic fixtures and a privately handled representative report: count/field comparisons, duplicate detection, repeated import, changed or missing rows, incorrect report types, cancellation, persistent reload, rejected data, failed writes, previous-copy restoration and full backup/update compatibility.
7. Verify the published app and the installed device with the operator. Keep only converter code, synthetic fixtures and documentation in GitHub; retain real files privately.

## Verification record and limitations
- B04 commit: `f6c3edfae61148cb1f2e30a4f7a266853d8c11bc`. Node state, exchange and NW roster suites passed. The private actual file resulted in 101 additions in empty test state and zero on repeat; published B04 UI and dedicated button observed; operator subsequently confirmed the real import worked on the installed app after finding the Duties-specific button.
- Full backup/email exchange is implemented, but the operator's actual full backup/restore and recipient round trip for this app have not been reported as verified. Offline device test is also separate.
- No other report conversion tested. Do not make a claim of support until separately validated and approved.

## Official report references
- [Preview, Save, Print or Email Reports](https://nwscheduler.com/how-to/printing-and-reports/save-and-print/)
- [Duties Schedules and Reports](https://nwscheduler.com/how-to/schedules-and-reports/duties-schedules-and-reports/)
- [Congregation Schedules and Reports](https://nwscheduler.com/how-to/schedules-and-reports/congregation-schedules-and-reports/)
- [Person Reports](https://nwscheduler.com/how-to/schedules-and-reports/members-reports/)
- [Public Talk Schedules and Reports](https://nwscheduler.com/how-to/schedules-and-reports/public-talk-schedules-and-reports/)

Related: [PROJECT-CONTINUITY.md](PROJECT-CONTINUITY.md), [PROJECT-FOUNDATION.md](PROJECT-FOUNDATION.md), [converter](tools/convert-nw-duties.py), [importer](nw-duties.js), [tests](tests/nw-duties.test.cjs).
