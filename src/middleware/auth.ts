import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users, type UserPermissions } from '../db/schema.ts';

const FOUNDER_EMAIL = 'memonaisha2403@gmail.com';

const FULL_PERMISSIONS: UserPermissions = {
  pages: true,
  services: true,
  products: true,
  portfolio: true,
  inquiries: true,
  chatbot: true,
  theme: true,
  users: true,
  settings: true,
};

const VIEWER_PERMISSIONS: UserPermissions = {
  pages: false,
  services: false,
  products: false,
  portfolio: false,
  inquiries: false,
  chatbot: false,
  theme: false,
  users: false,
  settings: false,
};

export interface AuthUserRecord {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: string;
  permissions: UserPermissions;
  isActive: boolean;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: AuthUserRecord;
}

export async function syncFirebaseUser(decoded: DecodedIdToken): Promise<AuthUserRecord> {
  const email = (decoded.email ?? '').toLowerCase();
  const displayName = decoded.name ?? email.split('@')[0] ?? 'TAQVION User';
  const existingUsers = await db.select().from(users).limit(1);
  const isFounderEmail = email === FOUNDER_EMAIL || existingUsers.length === 0;

  const existingByUid = await db.select().from(users).where(eq(users.uid, decoded.uid)).limit(1);
  if (existingByUid.length > 0) {
    const current = existingByUid[0];
    const [updated] = await db
      .update(users)
      .set({
        email: email || current.email,
        displayName: displayName || current.displayName,
        role: isFounderEmail ? 'founder' : current.role,
        permissions: isFounderEmail ? FULL_PERMISSIONS : current.permissions,
        updatedAt: new Date(),
      })
      .where(eq(users.id, current.id))
      .returning();
    return updated;
  }

  // Check if invited by email before first login
  if (email) {
    const invitedByEmail = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (invitedByEmail.length > 0) {
      const invited = invitedByEmail[0];
      const [linked] = await db
        .update(users)
        .set({
          uid: decoded.uid,
          displayName: displayName || invited.displayName,
          updatedAt: new Date(),
        })
        .where(eq(users.id, invited.id))
        .returning();
      return linked;
    }
  }

  const [created] = await db
    .insert(users)
    .values({
      uid: decoded.uid,
      email,
      displayName,
      role: isFounderEmail ? 'founder' : 'viewer',
      permissions: isFounderEmail ? FULL_PERMISSIONS : VIEWER_PERMISSIONS,
      isActive: true,
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
        displayName,
        updatedAt: new Date(),
      },
    })
    .returning();

  return created;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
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

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.dbUser = await syncFirebaseUser(decoded);
    if (!req.dbUser.isActive) {
      res.status(403).json({ error: 'Account is deactivated. Contact the founder.' });
      return;
    }
    next();
  } catch (error) {
    console.error('Auth verification failed:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid authentication token' });
  }
};

export const requireAdminPermission = (permissionKey?: keyof UserPermissions) => {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    await requireAuth(req, res, () => {
      const dbUser = req.dbUser;
      if (!dbUser) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }
      const isPrivilegedRole = dbUser.role === 'founder' || dbUser.role === 'admin' || dbUser.role === 'editor';
      if (!isPrivilegedRole) {
        res.status(403).json({ error: 'Admin access required. Request role permissions from the founder.' });
        return;
      }
      if (permissionKey && dbUser.role !== 'founder' && !dbUser.permissions[permissionKey]) {
        res.status(403).json({ error: `Permission "${permissionKey}" required for this action.` });
        return;
      }
      next();
    });
  };
};
