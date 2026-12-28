import { describe, expect, it } from 'vitest';
import { greetingFor, recordRecent } from './recents';

const entry = (refId: string) => ({ kind: 'product', refId, title: refId, route: `/catalog/${refId}` }) as const;

describe('recent lookups', () => {
  it('puts the newest lookup first and never lists the same item twice', () => {
    let items = recordRecent([], entry('a'), '2026-03-01T10:00:00Z');
    items = recordRecent(items, entry('b'), '2026-03-01T11:00:00Z');
    items = recordRecent(items, entry('a'), '2026-03-01T12:00:00Z');
    expect(items.map((item) => item.refId)).toEqual(['a', 'b']);
    expect(items[0].at).toBe('2026-03-01T12:00:00Z');
  });
});

describe('greeting', () => {
  it('follows the time of day', () => {
    expect(greetingFor(8)).toBe('早安');
    expect(greetingFor(14)).toBe('午安');
    expect(greetingFor(21)).toBe('晚安');
    expect(greetingFor(2)).toBe('晚安');
  });
});
