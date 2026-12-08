import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';

export default function ForgotPasswordPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2 text-amber-600">
          <Info className="w-5 h-5" />
          <h1 className="text-xl font-display font-bold text-slate-900">Password Recovery</h1>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Automated email/SMS password recovery is not currently configured on this server. Please contact the
          Mech3D World administrator directly for account assistance, or log in with your current password to
          update it from your profile.
        </p>
        <Link
          to="/login"
          className="inline-block px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold"
        >
          Back to Login
        </Link>
      </div>
    </div>
  );
}
