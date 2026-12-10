import type { Request, Response, NextFunction } from 'express';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import firebaseConfig from '../../firebase-applet-config.json' with { type: 'json' };

const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      projectId: firebaseConfig.projectId,
    });

export const adminAuth = getAuth(adminApp);

export interface VerifiedAuthUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
}

export interface AuthenticatedRequest extends Request {
  authUser?: VerifiedAuthUser;
}

let cachedJwksUrl: string | null = null;
let cachedJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getSupabaseJwks() {
  const jwksUrl = process.env.SUPABASE_JWKS_URL?.trim();
  if (!jwksUrl) return null;
  if (!cachedJwks || cachedJwksUrl !== jwksUrl) {
    cachedJwksUrl = jwksUrl;
    cachedJwks = createRemoteJWKSet(new URL(jwksUrl));
  }
  return cachedJwks;
}

export async function verifyBearerToken(token: string): Promise<VerifiedAuthUser | null> {
  // 1. Primary path: verify Firebase Auth ID token
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: typeof decoded.email === 'string' ? decoded.email : '',
      displayName: typeof decoded.name === 'string' ? decoded.name : '',
      photoURL: typeof decoded.picture === 'string' ? decoded.picture : '',
    };
  } catch {
    // Fall through to Supabase JWKS verification if configured
  }

  // 2. Secondary path: verify Supabase Auth JWT via SUPABASE_JWKS_URL
  const jwks = getSupabaseJwks();
  const supabaseUrl = process.env.SUPABASE_URL?.trim().replace(/\/$/, '');
  if (jwks && supabaseUrl) {
    try {
      const { payload } = await jwtVerify(token, jwks, {
        issuer: `${supabaseUrl}/auth/v1`,
      });
      if (typeof payload.sub === 'string' && payload.sub.length > 0) {
        const metadata =
          payload.user_metadata && typeof payload.user_metadata === 'object'
            ? (payload.user_metadata as Record<string, unknown>)
            : {};
        return {
          uid: payload.sub,
          email: typeof payload.email === 'string' ? payload.email : '',
          displayName: typeof metadata.full_name === 'string' ? metadata.full_name : '',
          photoURL: typeof metadata.avatar_url === 'string' ? metadata.avatar_url : '',
        };
      }
    } catch {
      return null;
    }
  }

  return null;
}

export async function requireServerAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing bearer token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Unauthorized: Empty bearer token' });
    return;
  }

  const verified = await verifyBearerToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Unauthorized: Invalid authentication token' });
    return;
  }

  req.authUser = verified;
  next();
}
