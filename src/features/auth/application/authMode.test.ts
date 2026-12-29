import { describe, expect, it } from 'vitest';
import { resolveAuthMode } from './authMode';

describe('resolveAuthMode', () => {
  it('uses the real provider whenever it is configured', () => {
    expect(resolveAuthMode({ authConfigured: true, devServer: false, demoRequested: false })).toBe('supabase');
    expect(resolveAuthMode({ authConfigured: true, devServer: true, demoRequested: true })).toBe('supabase');
  });

  it('refuses sign-in when nothing is configured', () => {
    expect(resolveAuthMode({ authConfigured: false, devServer: false, demoRequested: false })).toBe('unavailable');
    expect(resolveAuthMode({ authConfigured: false, devServer: true, demoRequested: false })).toBe('unavailable');
  });

  it('never enables the demo account in a build, even when the switch is set', () => {
    expect(resolveAuthMode({ authConfigured: false, devServer: false, demoRequested: true })).toBe('unavailable');
  });

  it('allows the demo account only on the dev server with the switch set', () => {
    expect(resolveAuthMode({ authConfigured: false, devServer: true, demoRequested: true })).toBe('demo');
  });
});
