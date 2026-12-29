# Clause candidate parser

The initial parser recognizes common structural patterns:
- 第X條 / 第 X 條
- 第X章 / 第X節 headings
- Chinese numeral/Arabic numeral article labels
- Lines containing common clause title delimiters such as 「第X條　標題」

It is intentionally conservative. It does not infer benefit scope, exclusions, claim eligibility, or legal meaning.
Every output includes source page and sequence and remains unverified.
Provider OCR text must be reviewed against the source page image/PDF before it is relied on.
