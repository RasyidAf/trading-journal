import { describe, it, expect } from 'vitest';
import { parseLocaleNumber } from './parseNumber';

describe('parseLocaleNumber', () => {
  it('parses comma decimals', () => {
    expect(parseLocaleNumber('0,15')).toBe(0.15);
  });

  it('parses dot decimals', () => {
    expect(parseLocaleNumber('0.15')).toBe(0.15);
  });
});
