import Constants from 'expo-constants';

export type IssueId =
  | 'waterStains' | 'mustySmell' | 'weakLocks' | 'noHeatControl' | 'pestSigns'
  | 'loudStreet' | 'poorLight' | 'lowPressure' | 'crackedWalls' | 'brokenAppliances'
  | 'noSmokeAlarm' | 'draftyWindows' | 'pressureToSign' | 'vagueFees' | 'unsafeArea'
  | 'noLaundry' | 'tinyKitchen' | 'poorPhoneSignal';
export type PositiveId =
  | 'inUnitLaundry' | 'dishwasher' | 'centralAir' | 'goodLight' | 'quietStreet'
  | 'secureEntry' | 'responsiveLandlord' | 'parkingIncluded' | 'utilitiesIncluded'
  | 'recentlyRenovated' | 'storageSpace' | 'outdoorSpace';

export interface TourInput {
  placeName: string;
  rent: number;
  monthlyFees: number;
  utilities: number;
  parking: number;
  deposit: number;
  applicationFee: number;
  leaseMonths: number;
  commuteMinutes: number;
  monthlyIncome: number;
  issues: IssueId[];
  positives: PositiveId[];
}
export interface SavedTour extends TourInput { id: string; savedAt: number; }
export type TourBand = 'strong' | 'promising' | 'caution' | 'walkaway';
export const BAND_LABEL: Record<TourBand, string> = {
  strong: 'Strong', promising: 'Promising', caution: 'Caution', walkaway: 'Walk away',
};
export type HistoryKind = 'check' | 'setup' | 'coach';
export interface HistoryEntry {
  id: string; at: number; title: string; kind: HistoryKind;
  detail: string | null;
}
export type CoachKind = 'verdict' | 'landlord' | 'negotiate';
export interface CoachResult { message: string; tips: string[]; source: 'live' | 'demo'; }
export const COACH_KINDS: { id: CoachKind; label: string }[] = [
  { id: 'verdict', label: 'Plain words verdict' },
  { id: 'landlord', label: 'Message to landlord' },
  { id: 'negotiate', label: 'Negotiation script' },
];
export const DISCLAIMER = 'RentReady gives general guidance only. It is not legal advice, not a lease review, and not an inspection. Its tour score is an estimate from what you enter and observe. Verify the lease, deposit rules, fees and your rights locally, and ask the landlord or a local tenant adviser before you sign or pay anything.';
export const DEMO_NOTE = 'The coach runs on a labelled DEMO on-device engine until the server backend is connected with its server side key. The tour score, true cost, red flags, landlord questions and saved tours work fully on device either way.';
export function timeLabel(at: number): string {
  const d = new Date(at); const h24 = d.getHours(); const h = h24 % 12 === 0 ? 12 : h24 % 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  return h + ':' + m + ' ' + (h24 >= 12 ? 'PM' : 'AM');
}
export function dateLabel(at: number): string {
  return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
export function money(n: number): string {
  return '$' + Math.round(n).toLocaleString('en-US');
}
export const appVersionLabel: string = Constants.expoConfig?.version ?? '1.0.0';
