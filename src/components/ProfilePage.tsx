import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogOut,
  ShieldAlert,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { formatBDT } from '../utils/commerce';
import type { AppRoute } from './Navbar';

interface ProfilePageProps {
  onNavigate: (route: AppRoute) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const {
    user,
    profile,
    isAdmin,
    logout,
    updateUserProfile,
    resendVerificationEmail,
    refreshUserVerification,
    changeUserPassword,
  } = useAuth();
  const { orders } = useStore();

  const [displayName, setDisplayName] = useState(profile?.displayName || user?.displayName || '');
  const [robloxUsername, setRobloxUsername] = useState(profile?.robloxUsername || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">Sign In Required</h1>
        <p className="text-sm text-zinc-400">Sign in to manage your profile and view order history.</p>
        <button
          type="button"
          onClick={() => onNavigate('/login')}
          className="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Go to Login
        </button>
      </div>
    );
  }

  const isPasswordUser = user.providerData.some((p) => p.providerId === 'password');
  const myOrders = orders.filter((o) => o.userId === user.uid);
  const totalSpent = myOrders
    .filter((o) => o.status !== 'Cancelled' && o.status !== 'Refunded')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setSavingProfile(true);
    try {
      await updateUserProfile({ displayName, robloxUsername, phone });
      setProfileMsg('Profile saved to Firestore.');
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    setPwErr(null);
    setSavingPw(true);
    try {
      await changeUserPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPwMsg('Password updated successfully.');
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold text-white">User Dashboard</h1>
          <p className="text-sm text-zinc-400">
            {user.email} · Role: <span className="text-indigo-300 font-medium">{isAdmin ? 'Administrator' : 'Customer'}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin ? (
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white"
            >
              Open Admin Dashboard
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => void logout().then(() => onNavigate('/'))}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-zinc-900 hover:bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {!user.emailVerified ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3 text-amber-200 text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">Email Verification Pending</div>
              <div className="text-xs text-amber-300/80">
                Verify your email address to unlock checkout and payment submissions.
              </div>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void resendVerificationEmail().then(() => setProfileMsg('Verification email sent.'))}
              className="rounded-lg border border-amber-400/40 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/40"
            >
              Resend Email
            </button>
            <button
              type="button"
              onClick={() => void refreshUserVerification()}
              className="rounded-lg bg-amber-500 text-zinc-950 px-3 py-1.5 text-xs font-semibold hover:bg-amber-400"
            >
              Check Verified
            </button>
          </div>
        </div>
      ) : null}

      {/* Account Overview Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-white/10 bg-[#10121b] p-5">
          <div className="text-xs text-zinc-400">Total Orders</div>
          <div className="font-mono-num text-2xl font-bold text-white mt-1">{myOrders.length}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#10121b] p-5">
          <div className="text-xs text-zinc-400">Total Spent</div>
          <div className="font-mono-num text-2xl font-bold text-white mt-1">{formatBDT(totalSpent)}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#10121b] p-5">
          <div className="text-xs text-zinc-400">Email Verification</div>
          <div className={`text-base font-semibold mt-1.5 ${user.emailVerified ? 'text-emerald-400' : 'text-amber-400'}`}>
            {user.emailVerified ? 'Verified Account' : 'Unverified'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="rounded-xl border border-white/10 bg-[#10121b] p-6 space-y-4">
          <div className="flex items-center gap-2 text-white font-display text-lg font-semibold">
            <UserIcon className="w-4 h-4 text-indigo-400" />
            <span>Profile &amp; Saved Roblox Handle</span>
          </div>

          <div>
            <label htmlFor="prof-name" className="block text-xs font-medium text-zinc-300 mb-1">
              Display Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="prof-roblox" className="block text-xs font-medium text-zinc-300 mb-1">
              Default Roblox Username
            </label>
            <input
              id="prof-roblox"
              type="text"
              value={robloxUsername}
              onChange={(e) => setRobloxUsername(e.target.value)}
              placeholder="e.g. DhakaBlox_99"
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-xs font-medium text-zinc-300 mb-1">
              Bangladesh Mobile Number
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3.5 py-2 text-sm text-white font-mono-num"
            />
          </div>

          {profileErr ? (
            <div className="flex items-center gap-2 text-xs text-rose-400">
              <AlertCircle className="w-4 h-4" />
              <span>{profileErr}</span>
            </div>
          ) : null}
          {profileMsg ? (
            <div className="flex items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>{profileMsg}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 px-5 py-2.5 text-xs font-semibold text-white"
          >
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        {/* Change Password / Recent Orders */}
        <div className="space-y-6">
          {isPasswordUser ? (
            <form onSubmit={handleChangePassword} className="rounded-xl border border-white/10 bg-[#10121b] p-6 space-y-4">
              <div className="flex items-center gap-2 text-white font-display text-lg font-semibold">
                <KeyRound className="w-4 h-4 text-indigo-400" />
                <span>Change Password</span>
              </div>

              <div>
                <label htmlFor="pw-current" className="block text-xs font-medium text-zinc-300 mb-1">
                  Current Password
                </label>
                <input
                  id="pw-current"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="pw-new" className="block text-xs font-medium text-zinc-300 mb-1">
                  New Password
                </label>
                <input
                  id="pw-new"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3.5 py-2 text-sm text-white"
                />
              </div>

              {pwErr ? <p className="text-xs text-rose-400">{pwErr}</p> : null}
              {pwMsg ? <p className="text-xs text-emerald-400">{pwMsg}</p> : null}

              <button
                type="submit"
                disabled={savingPw}
                className="rounded-lg border border-white/15 bg-zinc-800 hover:bg-zinc-700 px-4 py-2 text-xs font-semibold text-white"
              >
                {savingPw ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          ) : null}

          <div className="rounded-xl border border-white/10 bg-[#10121b] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-white">Recent Orders</h2>
              <button
                type="button"
                onClick={() => onNavigate('/orders')}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
              >
                View All Orders
              </button>
            </div>
            {myOrders.length === 0 ? (
              <p className="text-sm text-zinc-400">You have not placed any orders yet.</p>
            ) : (
              <div className="space-y-2.5">
                {myOrders.slice(0, 4).map((ord) => (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-zinc-900/70 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-mono-num font-semibold text-white">{ord.orderNumber}</div>
                      <div className="text-zinc-400">@{ord.robloxUsername}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-num font-semibold text-white">{formatBDT(ord.totalAmount)}</div>
                      <div className="text-indigo-300">{ord.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
