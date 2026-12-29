# Data Gap and Provenance Policy

Each historical fact should include:
- source record and URL / archive reference;
- publisher / insurer;
- access date and publication date where known;
- permission and attribution status;
- confidence / review status;
- reviewer and review timestamp;
- source checksum or document identifier where available.

Missing values remain null with a gap record. Never fabricate dates, approval numbers, product names or version relationships. Mark facts as `unknown`, `not_found_after_search` or `not_applicable` rather than filling guesses.

Search priority can include insurer official archives, regulator public disclosures, official document repositories and legally accessible archived material. Respect access restrictions and copyright.
