export function normalizeMedicalQuery(input: string): string {
  return input.normalize('NFKC')
    .toLocaleLowerCase('zh-TW')
    .replace(/[，。！？、；：,.!?;:（）()「」『』【】\s]+/g, ' ')
    .trim();
}
