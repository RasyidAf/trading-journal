import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { deferAfterAuthCallback } from './authHelpers';

describe('deferAfterAuthCallback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('runs work on the next macrotask (after auth callback returns)', () => {
    const order: string[] = [];
    const work = vi.fn(() => order.push('work'));

    order.push('before');
    deferAfterAuthCallback(work);
    order.push('after-sync');

    expect(work).not.toHaveBeenCalled();
    expect(order).toEqual(['before', 'after-sync']);

    vi.runAllTimers();
    expect(work).toHaveBeenCalledOnce();
    expect(order).toEqual(['before', 'after-sync', 'work']);
  });
});
