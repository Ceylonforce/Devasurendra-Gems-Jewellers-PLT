import crypto from 'crypto';

export const AUTH_COOKIE_NAME = 'dgj_admin_session';

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters');
  }
  return secret;
};

function base64urlEncode(input: string | Buffer): string {
  return (Buffer.isBuffer(input) ? input : Buffer.from(input))
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function createToken(username: string): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    username,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // 24 hours
  };

  const encodedHeader = base64urlEncode(JSON.stringify(header));
  const encodedPayload = base64urlEncode(JSON.stringify(payload));

  const dataToSign = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac('sha256', getSecret())
    .update(dataToSign)
    .digest();

  const encodedSignature = base64urlEncode(signature);

  return `${dataToSign}.${encodedSignature}`;
}

export function verifyToken(token: string): { username: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;
    const dataToSign = `${header}.${payload}`;

    const expectedSignature = crypto
      .createHmac('sha256', getSecret())
      .update(dataToSign)
      .digest();

    const encodedExpectedSignature = base64urlEncode(expectedSignature);

    // Validate signature
    if (encodedExpectedSignature !== signature) {
      return null;
    }

    // Validate expiration
    const payloadStr = Buffer.from(payload, 'base64').toString('utf8');
    const parsedPayload = JSON.parse(payloadStr);

    if (parsedPayload.exp && parsedPayload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return { username: parsedPayload.username };
  } catch (error) {
    return null;
  }
}
