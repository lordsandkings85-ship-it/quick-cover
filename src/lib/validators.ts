export interface VehiclePlateInfo {
  valid: boolean;
  formatted: string;
  stateCode: string;
  stateName: string;
  rtoCode: string;
  series: string;
  number: string;
  vehicleClassHint: string;
}

const INDIAN_STATE_CODES: Record<string, string> = {
  AN: 'Andaman & Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CG: 'Chhattisgarh',
  CH: 'Chandigarh',
  DD: 'Daman & Diu',
  DL: 'Delhi NCT',
  DN: 'Dadra & Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu & Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OD: 'Odisha',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  TS: 'Telangana',
  TG: 'Telangana',
  UK: 'Uttarakhand',
  UP: 'Uttar Pradesh',
  WB: 'West Bengal',
};

export function parseIndianVehiclePlate(raw: string): VehiclePlateInfo | null {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  // Standard Indian plate: SS NN [A-Z]{0,3} NNNN (e.g. KA04DK8337, DL01AB1234, BH series handled separately)
  const std = cleaned.match(/^([A-Z]{2})(\d{1,2})([A-Z]{0,3})(\d{4})$/);
  if (std) {
    const [, stateCode, rtoCode, series, number] = std;
    const stateName = INDIAN_STATE_CODES[stateCode];
    if (!stateName) return null;
    return {
      valid: true,
      formatted: `${stateCode}-${rtoCode.padStart(2, '0')}${series ? `-${series}` : ''}-${number}`,
      stateCode,
      stateName,
      rtoCode: rtoCode.padStart(2, '0'),
      series: series || '—',
      number,
      vehicleClassHint:
        series.startsWith('T') || series.startsWith('Y')
          ? 'Possible Commercial / Transport Series'
          : 'Standard Private / General Series',
    };
  }
  // Bharat (BH) Series: YY BH NNNN XX
  const bh = cleaned.match(/^(\d{2})BH(\d{4})([A-Z]{1,2})$/);
  if (bh) {
    const [, yr, num, letters] = bh;
    return {
      valid: true,
      formatted: `${yr}-BH-${num}-${letters}`,
      stateCode: 'BH',
      stateName: 'All-India Bharat Series (Pan-India)',
      rtoCode: `20${yr}`,
      series: letters,
      number: num,
      vehicleClassHint: 'Bharat Series (Non-Transport Personal Vehicle)',
    };
  }
  return null;
}

export interface PanInfo {
  valid: boolean;
  formatted: string;
  entityCode: string;
  entityType: string;
  surnameInitial: string;
}

const PAN_ENTITY_MAP: Record<string, string> = {
  P: 'Individual / Personal',
  C: 'Company',
  H: 'Hindu Undivided Family (HUF)',
  F: 'Partnership Firm / LLP',
  A: 'Association of Persons (AOP)',
  T: 'Trust',
  B: 'Body of Individuals (BOI)',
  L: 'Local Authority',
  J: 'Artificial Juridical Person',
  G: 'Government Entity',
};

export function parseIndianPAN(raw: string): PanInfo | null {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(cleaned)) return null;
  const entityCode = cleaned[3];
  return {
    valid: true,
    formatted: cleaned,
    entityCode,
    entityType: PAN_ENTITY_MAP[entityCode] ?? 'Unclassified Entity',
    surnameInitial: cleaned[4],
  };
}

const PIN_REGION_MAP: Record<string, string> = {
  '1': 'Delhi, Haryana, Punjab, HP, J&K, Ladakh, Chandigarh',
  '2': 'Uttar Pradesh & Uttarakhand',
  '3': 'Rajasthan & Gujarat',
  '4': 'Maharashtra, Goa, Madhya Pradesh & Chhattisgarh',
  '5': 'Andhra Pradesh, Telangana & Karnataka',
  '6': 'Tamil Nadu, Kerala, Puducherry & Lakshadweep',
  '7': 'West Bengal, Odisha, North-East & Andaman Islands',
  '8': 'Bihar & Jharkhand',
  '9': 'Army Postal Service (APS)',
};

export function decodeIndianPincode(raw: string): { valid: boolean; code: string; region: string } | null {
  const digits = raw.replace(/\D/g, '');
  if (!/^[1-9]\d{5}$/.test(digits)) return null;
  return {
    valid: true,
    code: digits,
    region: PIN_REGION_MAP[digits[0]] ?? 'India',
  };
}

export function isValidIndianMobile(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(digits);
}

export const MV_ACT_2019_FINES = [
  { offence: 'Driving / riding without valid insurance', section: 'Sec 196', penalty: '₹2,000 (first) / ₹4,000 (repeat)' },
  { offence: 'Riding two-wheeler without helmet', section: 'Sec 194D', penalty: '₹1,000 + 3-month DL suspension' },
  { offence: 'Driving without seat belt', section: 'Sec 194B', penalty: '₹1,000' },
  { offence: 'Driving without valid PUC certificate', section: 'Sec 190(2)', penalty: 'Up to ₹10,000 (repeat / state rules)' },
  { offence: 'Using mobile phone while driving', section: 'Sec 184', penalty: '₹1,000 – ₹5,000' },
  { offence: 'Driving without valid Licence', section: 'Sec 181', penalty: '₹5,000' },
  { offence: 'Overspeeding (LMV)', section: 'Sec 183', penalty: '₹1,000 – ₹2,000' },
  { offence: 'Drunk driving', section: 'Sec 185', penalty: '₹10,000 (first) / ₹15,000 (repeat)' },
  { offence: 'Blocking emergency vehicle', section: 'Sec 194E', penalty: '₹10,000' },
  { offence: 'Juvenile driving offence (owner liable)', section: 'Sec 199A', penalty: '₹25,000 + 12-month RC cancellation' },
];
