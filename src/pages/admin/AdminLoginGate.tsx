import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import { auth, authFetch, logOut, signInWithGoogle } from '../../lib/firebase.ts';
import type { UserPermissions } from '../../db/schema.ts';

export interface AdminUserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: string;
  permissions: UserPermissions;
  isActive: boolean;
}

interface Props {
  children: (user: AdminUserProfile, signOutFn: () => Promise<void>) => React.ReactNode;
}

export default function AdminLoginGate({ children }: Props) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      if (!u) {
        setAdminProfile(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      setAuthError(null);
      try {
        const res = await authFetch('/api/admin/me');
        const json = await res.json();
        if (!res.ok) {
          setAuthError(json.error || 'Unable to verify account role.');
          setAdminProfile(null);
        } else {
          setAdminProfile(json.user);
        }
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Authentication check failed.');
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In was cancelled or failed.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#020B2D] text-white flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-lg font-semibold">Verifying TAQVION Admin Session...</p>
          <p className="text-xs text-slate-300">Checking role permissions</p>
        </div>
      </div>
    );
  }

  if (!firebaseUser || !adminProfile) {
    return (
      <div className="min-h-screen bg-[#020B2D] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md p-8 rounded-2xl bg-[#041242] border border-[#12D9FF]/30 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/logo_9b419a5f.jpeg"
              alt="TAQVION Logo"
              className="w-11 h-11 rounded-lg object-cover"
            />
            <div>
              <h1 className="font-display text-xl font-bold">TAQVION Founder Admin</h1>
              <p className="text-xs text-slate-300">Role-Based CMS &amp; Visual Customizer</p>
            </div>
          </div>

          {authError && (
            <div className="p-3.5 rounded-lg bg-red-950/60 border border-red-400/40 text-xs text-red-200">
              {authError}
            </div>
          )}

          <p className="text-sm text-slate-200 leading-relaxed">
            Sign in with your authorized Google account to manage pages, services, pricing, products, portfolio projects, inquiries, AI assistant settings, and live theme customization.
          </p>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full py-3 px-4 rounded-lg bg-[#12D9FF] hover:bg-[#00E5FF] text-[#020B2D] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const isAllowed =
    adminProfile.role === 'founder' ||
    adminProfile.role === 'admin' ||
    adminProfile.role === 'editor';

  if (!isAllowed) {
    return (
      <div className="min-h-screen bg-[#020B2D] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md p-8 rounded-2xl bg-[#041242] border border-amber-400/40 space-y-5">
          <div className="flex items-center gap-3 text-amber-300">
            <ShieldAlert className="w-6 h-6" />
            <h1 className="font-display text-xl font-bold text-white">Access Restricted</h1>
          </div>
          <p className="text-sm text-slate-200 leading-relaxed">
            Signed in as <span className="font-semibold text-[#00E5FF]">{adminProfile.email}</span> (Role: {adminProfile.role}). Ask the TAQVION Founder to grant Editor or Admin access in User Management.
          </p>
          <button
            type="button"
            onClick={() => logOut()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return <>{children(adminProfile, () => logOut())}</>;
}
