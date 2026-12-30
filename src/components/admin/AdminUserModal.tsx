import { FormEvent, useEffect, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { AccountStatus, AdminUserRecord } from '../../types/admin';
import { UserRole } from '../../types/auth';

interface AdminUserModalProps {
  isOpen: boolean;
  editingUser: AdminUserRecord | null;
  onClose: () => void;
  onSave: (values: {
    fullName: string;
    email: string;
    role: UserRole;
    institution: string;
    status: AccountStatus;
  }) => Promise<void>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AdminUserModal({
  isOpen,
  editingUser,
  onClose,
  onSave,
}: AdminUserModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('MEDICAL_PROFESSIONAL');
  const [institution, setInstitution] = useState('');
  const [status, setStatus] = useState<AccountStatus>('ACTIVE');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingUser) {
      setFullName(editingUser.fullName);
      setEmail(editingUser.email);
      setRole(editingUser.role);
      setInstitution(editingUser.institution ?? '');
      setStatus(editingUser.status);
    } else {
      setFullName('');
      setEmail('');
      setRole('MEDICAL_PROFESSIONAL');
      setInstitution('');
      setStatus('ACTIVE');
    }
    setError('');
  }, [isOpen, editingUser]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Full name is required.');
      return;
    }
    if (!editingUser && !EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        fullName,
        email,
        role,
        institution,
        status,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to save user changes.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071421]/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-user-modal-title"
    >
      <div className="relative w-full max-w-md bg-[#102334] border border-[#F4F7FA]/15 rounded-xl p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="admin-user-modal-title"
            className="text-lg font-semibold text-[#F4F7FA]"
          >
            {editingUser ? 'Edit User & Role Assignment' : 'Create New User'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close user modal"
            className="p-1.5 rounded-lg text-[#9BAAB7] hover:text-[#F4F7FA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="admin-user-name"
              className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
            >
              Full Name
            </label>
            <input
              id="admin-user-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Dr. A. Mehta"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-user-email"
              className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
            >
              Institutional Email
            </label>
            <input
              id="admin-user-email"
              type="email"
              disabled={Boolean(editingUser)}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@institution.org"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] disabled:opacity-60 focus:border-[#00C8E8] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="admin-user-role"
                className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
              >
                Assigned Role
              </label>
              <select
                id="admin-user-role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
              >
                <option value="MEDICAL_PROFESSIONAL">
                  Medical Professional
                </option>
                <option value="RESEARCHER">Researcher</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>

            {editingUser && (
              <div>
                <label
                  htmlFor="admin-user-status"
                  className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
                >
                  Account Status
                </label>
                <select
                  id="admin-user-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AccountStatus)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="DISABLED">Disabled</option>
                  <option value="PENDING_VERIFICATION">
                    Pending Verification
                  </option>
                </select>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="admin-user-inst"
              className="block text-xs font-medium text-[#F4F7FA] mb-1.5"
            >
              Institution / Department
            </label>
            <input
              id="admin-user-inst"
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="Radiology Department"
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#071421] border border-[#F4F7FA]/15 text-sm text-[#F4F7FA] focus:border-[#00C8E8] focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="bg-[#FF5C67]/10 border border-[#FF5C67]/40 rounded-lg p-3 flex items-start gap-2 text-xs text-[#F4F7FA]"
            >
              <AlertCircle className="w-4 h-4 text-[#FF5C67] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#F4F7FA]/15 text-xs font-medium text-[#9BAAB7] hover:text-[#F4F7FA] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00C8E8] hover:bg-[#19B9A5] disabled:opacity-60 text-[#071421] text-xs font-semibold cursor-pointer"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingUser ? 'Save Changes' : 'Create User'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
