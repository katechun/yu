import { describe, it, expect } from 'vitest';
import { validateCatchForm } from '../../src/validation/catch';

describe('Catch form validation', () => {
  it('requires species, time, and location', () => {
    const res = validateCatchForm({ species: '', time: '', location: '' });
    expect(res.success).toBe(false);
    if (!res.success) {
      const fields = res.error.flatten().fieldErrors;
      expect(fields.species?.[0]).toBeTruthy();
      expect(fields.time?.[0]).toBeTruthy();
      expect(fields.location?.[0]).toBeTruthy();
    }
  });

  it('accepts optional weight/length when empty', () => {
    const res = validateCatchForm({ species: 'Trout', time: '2025-01-01T10:00', location: 'Lake', weight: '', length: '' });
    expect(res.success).toBe(true);
  });

  it('rejects negative numbers', () => {
    const res = validateCatchForm({ species: 'Bass', time: '2025-01-01T10:00', location: 'River', weight: -1, length: -5 });
    expect(res.success).toBe(false);
  });

  it('coerces numeric strings', () => {
    const res = validateCatchForm({ species: 'Bass', time: '2025-01-01T10:00', location: 'River', weight: '2.5', length: '45' });
    expect(res.success).toBe(true);
  });
});
