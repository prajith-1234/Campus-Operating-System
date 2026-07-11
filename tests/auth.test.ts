import { createSession, getSession } from '../src/lib/auth/session';
import { verifyPassword, hashPassword } from '../src/lib/auth/password';

describe('Auth Utilities', () => {
  it('should verify a correctly hashed password', () => {
    const raw = 'my-secret-password';
    const hash = hashPassword(raw);
    expect(verifyPassword(raw, hash)).toBe(true);
  });

  it('should reject an incorrect password', () => {
    const raw = 'my-secret-password';
    const hash = hashPassword(raw);
    expect(verifyPassword('wrong-password', hash)).toBe(false);
  });
  
  it('should create and verify a session token with role', async () => {
    const token = await createSession('user-123', 'ADMINISTRATOR');
    const session = await getSession(token);
    expect(session).not.toBeNull();
    expect(session?.userId).toBe('user-123');
    expect(session?.role).toBe('ADMINISTRATOR');
  });

  it('should default to STUDENT role if none provided', async () => {
    const token = await createSession('user-123');
    const session = await getSession(token);
    expect(session?.role).toBe('STUDENT');
  });
});
