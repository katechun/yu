import type { LoginResponse } from '@/types/auth';

export interface AuthApi {
  sendSmsCode(phone: string): Promise<{ success: true }>
  loginWithSms(phone: string, code: string): Promise<LoginResponse>
}

function isValidE164(phone: string) {
  return /^\+?[1-9]\d{7,14}$/.test(phone);
}

class MockAuthApi implements AuthApi {
  private codes = new Map<string, { code: string; expires: number; attempts: number; lastSentAt: number }>();

  async sendSmsCode(phone: string): Promise<{ success: true }> {
    if (!isValidE164(phone)) {
      throw new Error('Invalid phone number format');
    }
    const now = Date.now();
    const existing = this.codes.get(phone);
    if (existing && now - existing.lastSentAt < 60_000) {
      const seconds = Math.ceil((60_000 - (now - existing.lastSentAt)) / 1000);
      const err: any = new Error(`Please wait ${seconds}s before requesting another code`);
      err.code = 'RATE_LIMIT';
      throw err;
    }
    const code = (Math.floor(Math.random() * 900000) + 100000).toString();
    this.codes.set(phone, { code, expires: now + 5 * 60_000, attempts: 0, lastSentAt: now });
    // In a real system, the code would be sent via SMS. For mock, we log to console.
    console.info(`[MockAuthApi] SMS code for ${phone}: ${code}`);
    return { success: true } as const;
  }

  async loginWithSms(phone: string, code: string): Promise<LoginResponse> {
    const entry = this.codes.get(phone);
    if (!entry) {
      throw new Error('No code requested for this phone');
    }
    const now = Date.now();
    if (now > entry.expires) {
      throw new Error('Code expired, please request a new one');
    }
    entry.attempts += 1;
    if (entry.attempts > 5) {
      const err: any = new Error('Too many attempts, please request a new code');
      err.code = 'TOO_MANY_ATTEMPTS';
      throw err;
    }
    if (code !== entry.code) {
      const err: any = new Error('Invalid code');
      err.code = 'INVALID_CODE';
      throw err;
    }
    const token = btoa(JSON.stringify({ sub: phone, iat: Math.floor(now / 1000) }));
    return {
      token: `mock.${token}.sig`,
      user: { id: `user_${phone}`, phone }
    };
  }
}

class HttpAuthApi implements AuthApi {
  async sendSmsCode(phone: string): Promise<{ success: true }> {
    const res = await fetch('/api/auth/sms/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone })
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'Failed to send code');
    }
    return { success: true } as const;
  }
  async loginWithSms(phone: string, code: string): Promise<LoginResponse> {
    const res = await fetch('/api/auth/login/sms', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, code })
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'Login failed');
    }
    return res.json();
  }
}

const useMock = (import.meta as any).env?.VITE_USE_MOCK_AUTH !== 'false';

export const authApi: AuthApi = useMock ? new MockAuthApi() : new HttpAuthApi();
