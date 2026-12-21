import React, { useEffect, useState } from 'react';
import { Loader2, Plus, X } from 'lucide-react';
import type { CrudTableName } from '../../types/studio';

interface FieldSpec {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'checkbox' | 'date';
  required?: boolean;
  options?: string[];
  defaultValue?: any;
  placeholder?: string;
}

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const TABLE_CREATE_SCHEMAS: Record<CrudTableName, { title: string; fields: FieldSpec[] }> = {
  donors: {
    title: 'Add Donor Record',
    fields: [
      { key: 'fullName', label: 'Full Name', type: 'text', required: true, placeholder: 'Dr. Rafiqul Islam' },
      { key: 'bloodGroup', label: 'Blood Group', type: 'select', options: BLOOD_GROUPS, defaultValue: 'O+' },
      { key: 'batch', label: 'Batch / Department', type: 'text', defaultValue: 'SZMC' },
      { key: 'districtArea', label: 'District / Area', type: 'text', defaultValue: 'Bogura' },
      { key: 'phoneNumber', label: 'Phone Number', type: 'text', placeholder: '+880 1XXX-XXXXXX' },
      { key: 'email', label: 'Email Address', type: 'text', placeholder: 'donor@example.com' },
      { key: 'donationCount', label: 'Previous Donations', type: 'number', defaultValue: 0 },
      { key: 'availabilityStatus', label: 'Status', type: 'select', options: ['available', 'cooldown', 'unavailable'], defaultValue: 'available' },
      { key: 'isVerifiedDonor', label: 'Mark as Verified Donor', type: 'checkbox', defaultValue: false },
    ],
  },
  blood_requests: {
    title: 'Create Blood Request',
    fields: [
      { key: 'patientName', label: 'Patient Name', type: 'text', required: true, placeholder: 'Patient name' },
      { key: 'bloodGroup', label: 'Blood Group Needed', type: 'select', options: BLOOD_GROUPS, defaultValue: 'O+' },
      { key: 'unitsRequired', label: 'Units Required', type: 'number', defaultValue: 1 },
      { key: 'urgency', label: 'Urgency', type: 'select', options: ['critical', 'urgent', 'normal'], defaultValue: 'urgent' },
      { key: 'hospitalLocation', label: 'Hospital / Ward', type: 'text', required: true, defaultValue: 'SZMC Hospital' },
      { key: 'contactPhone', label: 'Contact Phone', type: 'text', placeholder: '+880 1XXX-XXXXXX' },
      { key: 'status', label: 'Request Status', type: 'select', options: ['open', 'in_progress', 'fulfilled', 'cancelled'], defaultValue: 'open' },
      { key: 'notes', label: 'Clinical Notes', type: 'textarea', placeholder: 'Ward, bed number, or timing details.' },
    ],
  },
  donation_records: {
    title: 'Log Donation Record',
    fields: [
      { key: 'donorName', label: 'Donor Name', type: 'text', required: true },
      { key: 'donorId', label: 'Donor ID (optional)', type: 'text', placeholder: 'Leave blank to link first donor' },
      { key: 'bloodGroup', label: 'Blood Group', type: 'select', options: BLOOD_GROUPS, defaultValue: 'O+' },
      { key: 'date', label: 'Donation Date', type: 'date', defaultValue: new Date().toISOString().slice(0, 10) },
      { key: 'location', label: 'Hospital / Camp Location', type: 'text', required: true, defaultValue: 'SZMC Hospital' },
      { key: 'status', label: 'Verification Status', type: 'select', options: ['pending', 'approved', 'rejected'], defaultValue: 'approved' },
      { key: 'verificationNotes', label: 'Notes', type: 'textarea' },
    ],
  },
  certificates: {
    title: 'Issue Certificate Record',
    fields: [
      { key: 'donorName', label: 'Recipient Name', type: 'text', required: true },
      { key: 'bloodGroup', label: 'Blood Group', type: 'select', options: BLOOD_GROUPS, defaultValue: 'O+' },
      { key: 'achievementName', label: 'Achievement Title', type: 'text', required: true, defaultValue: 'Certificate of Honour' },
      { key: 'issuedDate', label: 'Issued Date', type: 'date', defaultValue: new Date().toISOString().slice(0, 10) },
      { key: 'authorizedSigner', label: 'Authorized Signer', type: 'text', defaultValue: 'Super Admin, Sondhani SZMC' },
    ],
  },
  community_posts: {
    title: 'Create Community Post',
    fields: [
      { key: 'authorName', label: 'Author Display Name', type: 'text', defaultValue: 'Sondhani SZMC Desk' },
      { key: 'type', label: 'Post Category', type: 'select', options: ['announcement', 'story', 'achievement'], defaultValue: 'announcement' },
      { key: 'content', label: 'Post Content', type: 'textarea', required: true, placeholder: 'Write the announcement or update...' },
    ],
  },
  donation_camps: {
    title: 'Create Donation Camp',
    fields: [
      { key: 'name', label: 'Camp Name', type: 'text', required: true, placeholder: 'Annual Blood Grouping Drive' },
      { key: 'date', label: 'Date', type: 'date', defaultValue: new Date().toISOString().slice(0, 10) },
      { key: 'time', label: 'Time', type: 'text', defaultValue: '09:00 AM - 04:00 PM' },
      { key: 'location', label: 'Venue', type: 'text', required: true, defaultValue: 'SZMC Campus Auditorium' },
      { key: 'organizer', label: 'Organizer', type: 'text', defaultValue: 'Sondhani SZMC Unit' },
      { key: 'status', label: 'Status', type: 'select', options: ['upcoming', 'live', 'completed'], defaultValue: 'upcoming' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  notices: {
    title: 'Create Official Notice',
    fields: [
      { key: 'title', label: 'Notice Title', type: 'text', required: true },
      { key: 'message', label: 'Notice Message', type: 'textarea', required: true },
      { key: 'severity', label: 'Severity', type: 'select', options: ['info', 'warning', 'urgent', 'critical'], defaultValue: 'info' },
      { key: 'isActive', label: 'Publish immediately', type: 'checkbox', defaultValue: true },
      { key: 'showBanner', label: 'Show in top announcement bar', type: 'checkbox', defaultValue: false },
    ],
  },
  notifications: {
    title: 'Create Internal Notification',
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'message', label: 'Message', type: 'textarea', required: true },
      { key: 'type', label: 'Type', type: 'select', options: ['system', 'notice', 'emergency'], defaultValue: 'system' },
      { key: 'userId', label: 'Recipient (ALL, ADMIN, or donor ID)', type: 'text', defaultValue: 'ALL' },
    ],
  },
};

export interface StudioCreateRecordModalProps {
  isOpen: boolean;
  table: CrudTableName;
  onClose: () => void;
  onSubmit: (table: CrudTableName, payload: Record<string, unknown>) => Promise<boolean>;
}

export const StudioCreateRecordModal: React.FC<StudioCreateRecordModalProps> = ({
  isOpen,
  table,
  onClose,
  onSubmit,
}) => {
  const schema = TABLE_CREATE_SCHEMAS[table];
  const [formState, setFormState] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const initial: Record<string, any> = {};
    for (const f of schema.fields) {
      initial[f.key] = f.defaultValue ?? (f.type === 'checkbox' ? false : f.type === 'number' ? 0 : '');
    }
    setFormState(initial);
    setError(null);
  }, [isOpen, table, schema.fields]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (const f of schema.fields) {
      if (f.required && !String(formState[f.key] ?? '').trim()) {
        setError(`${f.label} is required.`);
        return;
      }
    }
    setSaving(true);
    setError(null);
    const ok = await onSubmit(table, formState);
    setSaving(false);
    if (ok) {
      onClose();
    } else {
      setError('Could not create record. Please check fields and try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="text-sm font-semibold">{schema.title}</h2>
            <p className="text-[11px] text-[var(--text-muted)] font-mono mt-0.5">
              {table}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10"
            aria-label="Close create dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          {schema.fields.map((field) => (
            <div key={field.key} className="space-y-1">
              {field.type !== 'checkbox' && (
                <label className="block text-xs font-medium text-[var(--text-primary)]">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
              )}

              {field.type === 'text' || field.type === 'date' || field.type === 'number' ? (
                <input
                  type={field.type}
                  value={formState[field.key] ?? ''}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value,
                    }))
                  }
                  placeholder={field.placeholder}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                />
              ) : field.type === 'textarea' ? (
                <textarea
                  rows={3}
                  value={formState[field.key] ?? ''}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  placeholder={field.placeholder}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                />
              ) : field.type === 'select' ? (
                <select
                  value={formState[field.key] ?? ''}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                >
                  {(field.options ?? []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <label className="flex items-center gap-2.5 text-xs text-[var(--text-primary)] pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(formState[field.key])}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, [field.key]: e.target.checked }))
                    }
                    className="h-4 w-4 rounded border-[var(--border-subtle)] accent-[var(--accent-primary)]"
                  />
                  <span>{field.label}</span>
                </label>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent-primary)] text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>Create Record</span>
          </button>
        </div>
      </form>
    </div>
  );
};
