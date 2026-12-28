import { ProductTabId } from '../data/insuranceData';

export interface QuoteRequest {
  tab: ProductTabId;
  identifier: string;
  mobile: string;
  isNewVehicle?: boolean;
  members?: string[];
  tripDays?: number;
  destination?: string;
  homeValueLakhs?: number;
  /** Optional structured details from product pages (indicative estimates only). */
  vehicleAgeYears?: number;
  ncbPct?: number;
  lifeAge?: number;
  lifeCoverLakhs?: number;
  lifeTobacco?: boolean;
  businessTurnoverLakhs?: number;
  businessType?: string;
}
