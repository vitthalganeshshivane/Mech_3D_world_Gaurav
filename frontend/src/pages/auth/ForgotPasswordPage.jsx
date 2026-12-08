import { Link } from 'react-router-dom';

export default function ForgotPasswordPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16 space-y-4">
      <h1 className="text-[24px] font-medium text-[#111111]">Password Recovery</h1>
      <p className="text-sm text-[#707072] leading-relaxed">
        Automated email/SMS password recovery is not currently configured on this server. Please contact the
        Mech3D World administrator directly for account assistance, or sign in with your current password to
        update it from your profile.
      </p>
      <Link to="/login" className="btn-nike-primary h-10 text-sm px-6">
        Back to Sign In
      </Link>
    </div>
  );
}
