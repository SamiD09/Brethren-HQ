import NameChangeForm from '../forms/NameChangeForm';
import EmailChangeForm from '../forms/EmailChangeForm';
import PasswordChangeForm from '../forms/PasswordChangeForm';
import CreatePasswordForm from '../forms/CreatePasswordForm';

export default function AccountSection({ user }) {
  return (
    <section>
      <h3 className="text-lg font-bold text-white mb-4">Account</h3>
      <div className="space-y-4">
        <div className="glass rounded-2xl p-6">
          <h4 className="text-sm font-semibold text-white mb-4">Name & Username</h4>
          <NameChangeForm />
        </div>
        <div className="glass rounded-2xl p-6">
          <h4 className="text-sm font-semibold text-white mb-4">
            {user?.has_usable_password !== false ? 'Change Password' : 'Create Password'}
          </h4>
          <p className="text-xs text-slate-500 mb-3">
            {user?.has_usable_password !== false
              ? 'Update your account password'
              : 'You signed up with OAuth. Create a password to enable username/password login.'}
          </p>
          {user?.has_usable_password !== false ? <PasswordChangeForm /> : <CreatePasswordForm />}
        </div>
        <div className="glass rounded-2xl p-6">
          <h4 className="text-sm font-semibold text-white mb-4">Change Email</h4>
          <EmailChangeForm />
        </div>
      </div>
    </section>
  );
}
