import { describe, it, expect } from 'vitest';
import { validateProfileForm } from '../../src/validation/profile';

describe('Profile form validation', () => {
  it('requires nickname with min length', () => {
    const res = validateProfileForm({ nickname: 'A' });
    expect(res.success).toBe(false);
  });

  it('accepts valid nickname', () => {
    const res = validateProfileForm({ nickname: 'Angler Joe' });
    expect(res.success).toBe(true);
  });
});
