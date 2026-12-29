import { describe, expect, it } from 'vitest';
import { normalizeMedicalQuery } from '../src/application/normalize-medical-query';

describe('normalizeMedicalQuery', () => {
  it('normalizes full-width input and punctuation', () => {
    expect(normalizeMedicalQuery('　心肌梗塞，急性！ ')).toBe('心肌梗塞 急性');
  });
});
