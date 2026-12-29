# Regular Expression Corrections

The original source used double-escaped regex tokens. In JavaScript regex literals, use one backslash for regex metacharacters.

## Sprint 9 `normalize-query.ts`
Use:
```ts
.replace(/[，。！？、；：,.!?;:（）()「」『』【】\s]+/g, ' ')
```

## Sprint 10 `normalize-medical-query.ts`
Use:
```ts
.replace(/[，。！？、；：,.!?;:（）()「」『』【】\s]+/g, ' ')
```

## Sprint 13 `validate-upload.ts`
Use:
```ts
const extension = input.filename.toLocaleLowerCase().match(/\.[^.]+$/)?.[0] ?? '';
```

## Sprint 13 `quality-check.ts`
Use:
```ts
/[0-9０-９]+\s*(日|天|年|個月|％|%|元)/
```

Do not treat the corrected regular expressions as file security. File type must be checked from actual file bytes on the server, not only the filename or a client-provided MIME string.
