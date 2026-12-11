import type { BloodGroup } from '../types.ts';

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Blood compatibility matrix: Can donor give to recipient?
export const isBloodCompatible = (donor: BloodGroup, recipient: BloodGroup): boolean => {
  const compatibilityMap: Record<BloodGroup, BloodGroup[]> = {
    'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // Universal donor
    'O+': ['O+', 'A+', 'B+', 'AB+'],
    'A-': ['A-', 'A+', 'AB-', 'AB+'],
    'A+': ['A+', 'AB+'],
    'B-': ['B-', 'B+', 'AB-', 'AB+'],
    'B+': ['B+', 'AB+'],
    'AB-': ['AB-', 'AB+'],
    'AB+': ['AB+'], // Universal recipient for receiving, gives only to AB+
  };

  return compatibilityMap[donor]?.includes(recipient) ?? false;
};

// Compatible donors for a given recipient blood group
export const getCompatibleDonorsFor = (recipient: BloodGroup): BloodGroup[] => {
  const recipientCanReceiveFrom: Record<BloodGroup, BloodGroup[]> = {
    'O-': ['O-'],
    'O+': ['O-', 'O+'],
    'A-': ['O-', 'A-'],
    'A+': ['O-', 'O+', 'A-', 'A+'],
    'B-': ['O-', 'B-'],
    'B+': ['O-', 'O+', 'B-', 'B+'],
    'AB-': ['O-', 'A-', 'B-', 'AB-'],
    'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // Universal recipient
  };

  return recipientCanReceiveFrom[recipient] || [];
};

// Calculate next estimated eligibility (standard 90 days after donation)
export const calculateNextEligibilityDate = (lastDonationDateStr: string): string => {
  try {
    const lastDate = new Date(lastDonationDateStr);
    if (isNaN(lastDate.getTime())) {
      return new Date().toISOString().split('T')[0];
    }
    const nextDate = new Date(lastDate);
    nextDate.setDate(nextDate.getDate() + 90);
    return nextDate.toISOString().split('T')[0];
  } catch {
    return 'Available Now';
  }
};

// Check if currently eligible based on date
export const isDateEligible = (nextEligibleDateStr: string): boolean => {
  try {
    const targetDate = new Date(nextEligibleDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today >= targetDate;
  } catch {
    return true;
  }
};

// Mask phone number for public privacy
export const maskPhoneNumber = (phone: string): string => {
  if (!phone || phone.length < 7) return '017••••••';
  const start = phone.slice(0, 3);
  const end = phone.slice(-2);
  return `${start}••••••${end}`;
};

// Generate Certificate ID
export const generateCertificateId = (seedNumber: number): string => {
  const year = new Date().getFullYear();
  const padded = String(seedNumber).padStart(6, '0');
  return `SDN-CERT-${year}-${padded}`;
};
