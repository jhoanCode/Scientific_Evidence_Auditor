# AI Robotix Hackathon papers

This collection contains the five selected papers in the requested order. Open a paper folder’s `README.md` for the DOI, file details, and data-access links.

| Folder | Paper topic | Data included |
| --- | --- | --- |
| 01 | Genetic risk score for type 2 diabetes | Published model and incidence numbers as CSV |
| 02 | CancerSEEK blood test | Author workbook with supplementary tables S1–S11 |
| 03 | APOE and familial Alzheimer’s disease | Published allele-frequency comparisons as CSV |
| 04 | Glioblastoma genomics | Published gene-alteration and survival numbers as CSV and processed Bioconductor data |
| 05 | Single-cell analysis of Alzheimer’s disease | Eight published supplementary spreadsheets |

`sources.csv` identifies the source, file type, and SHA-256 checksum for the papers and data. Data extracted from a figure or table are labelled in the manifest. Each folder also records the availability of the original supplemental and participant-level files.

## Scientific Evidence Auditor

This folder also contains a local, browser-based scientific-audit prototype for exploring the paper collection and reviewing numerical claims against selected published extracts. It does not send article text to a server, and its deterministic text-and-number matching is not a scientific verdict or a substitute for expert review.

### Run locally

Open `index.html` directly in a modern browser. The app reads its catalog from `evidence-data.js`; no application server or runtime installation is needed. PDF.js, Mammoth (DOCX), and SheetJS (XLS/XLSX) are loaded from CDNs, so those formats require an internet connection to load the libraries. Article contents are processed in the browser and are not sent to those providers. PDF extraction is limited to 80 pages and 20 MB; scanned image-only PDFs need OCR, which is not included.

### Review workflow and limitations

- Browse the five studies, their source links, local files, and available extracted evidence.
- Paste article text, select multiple files, or choose a folder. The browser reads PDF, DOCX, CSV/TSV, XLS/XLSX, TXT/Markdown/JSON, and selected code/text formats. CSV and workbook evidence includes sheet/row locations; PDF claims include page locations; DOCX claims include paragraph locations; code is shown with line locations. Analysis is limited to 20 MB per file, 80 PDF pages, 10,000 rows per table/sheet, and 30,000 text/code segments per file. Unsupported or unreadable files remain in the queue as **No verificable** rather than being silently dropped.
- The analyzer identifies numeric statements and selected hypothesis/result language in article-like documents, locates DOI references, and searches loaded documents, datasets, code text, and catalog extracts for related evidence. It does not retrieve or validate references on the internet. DOI matches are checked only against the bundled catalog or loaded files.
- Use **Eliminar textos** to clear pasted content and remove all queued files, or remove individual files from the queue. **Seguimiento** shows the article location, evidence file/row/page/line, matching terms and numbers, basic calculations, and similarity. Related claims from different files are compared directly and against shared evidence; possible numeric differences are counted separately and trigger a review recommendation.
- Each claim receives one of five statuses: **Verificado** (limited arithmetic derived from loaded data agrees), **Coincidencia** (related evidence found, without an independent check), **Inconsistencia** (a numeric mismatch or table calculation disagreement needs review), **Sin evidencia** (sources were searched but no related evidence was found), or **No verificable** (required evidence, readable text, or inputs are unavailable).
- **Verificado is not a scientific verdict.** The app uses deterministic text/number matching, not an AI model; it does not assess causal inference, validate statistical methods, or reproduce an analysis. A possible inconsistency may reflect different cohorts, units, rounding, definitions, or methods. Confirm every result against the original publication and supplements.
- Code and notebooks are inspected as text only and are never executed. There is no sandboxed code reproduction. External references are not checked against Crossref, PubMed, or other services.
- Record a local human-review status for each finding or export the report as JSON, including findings, evidence locations, file inventory, status counts, and cross-file comparisons. Review statuses are saved in this browser's local storage.
- Data availability remains a limitation: some included papers provide only published summary extracts, not participant-level data. A file being present in a folder does not mean its contents are complete or suitable for verifying a particular claim.
