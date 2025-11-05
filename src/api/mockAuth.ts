type OtpRecord = { code: string; expiresAt: number; attempts: number };

const otpStore: Record<string, OtpRecord> = {};
const rateLimit: Record<string, { lastSent: number; count: number }> = {};

const now = () => Date.now();
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

export const mockApi = {
  sendOtp: async (contact: string, contactType: 'email' | 'phone') => {

    const rl = rateLimit[contact] || { lastSent: 0, count: 0 };
    if (now() - rl.lastSent > 1000 * 60 * 60) {
      rl.count = 0;
      rl.lastSent = now();
    }
    if (rl.count >= 5) throw new Error('Rate limit exceeded. Try later.');
    rl.count += 1;
    rl.lastSent = now();
    rateLimit[contact] = rl;

    const code = generateOtp();
    otpStore[contact] = { code, expiresAt: now() + 1000 * 60 * 5, attempts: 0 };
    await new Promise((r) => setTimeout(r, 350)); 

    return { success: true, otp: code };
  },

  verifyOtp: async (contact: string, code: string) => {
    const rec = otpStore[contact];
    if (!rec) throw new Error('No OTP sent to this contact');
    if (now() > rec.expiresAt) {
      delete otpStore[contact];
      throw new Error('OTP expired');
    }
    if (rec.attempts >= 5) {
      delete otpStore[contact];
      throw new Error('Too many attempts');
    }
    rec.attempts += 1;
    if (rec.code !== code) throw new Error('Invalid OTP');

    delete otpStore[contact];
    const token = 'mock-token-' + Math.random().toString(36).slice(2);
    const user = { id: 'u_' + Math.random().toString(36).slice(2), name: 'Demo User', ...(contact.includes('@') ? { email: contact } : { phone: contact }) };
    return { token, user };
  },

  googleSignIn: async () => {
    await new Promise((r) => setTimeout(r, 600));
    if (Math.random() < 0.05) throw new Error('Network error during Google sign-in');
    const token = 'google-mock-' + Math.random().toString(36).slice(2);
    const profile = { id: 'g_' + Math.random().toString(36).slice(2), name: 'Google User', email: 'user@example.com' };
    return { token, profile };
  },
};
