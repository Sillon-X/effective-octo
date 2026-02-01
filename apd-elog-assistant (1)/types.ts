
export interface Officer {
  id: string;
  rank: string;
  name: string;
  idNumber: string;
  acDate: string; // DD/MM/YYYY
  isFemale: boolean;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface FormattingResult {
  formattedText: string;
  count: number;
}

export interface IncidentReportData {
  detectingOfficerRole: string;
  customJobRole: string;
  detectingOfficerName: string;
  detectingOfficerPass: string;
  detectionTime: string;
  bagDescription: string;
  terminal: string;
  sector: string;
  area: string;
  exactSpot: string;
  avsoName: string;
  avsoPass: string;
  swabTime: string;
  bagStatus: 'unlocked' | 'locked';
  bagContents: string;
  xrayLocation: string;
  xrayAvsoName: string;
  xrayAvsoPass: string;
  xrayTime: string;
  xrayScanContents: string;
  ownerPresent: boolean;
  firNumber: string;
  numBags: string;
  nietdPresent: boolean;
}

export interface FlightRecord {
  flightCode: string;
  etd: string;
  days: {
    Monday: boolean;
    Tuesday: boolean;
    Wednesday: boolean;
    Thursday: boolean;
    Friday: boolean;
    Saturday: boolean;
    Sunday: boolean;
  };
  terminal: string;
  shift: 'Day' | 'Night';
}

export interface ShopVisitData {
  resourceTag: string;
  terminal: string;
  startTime: string;
  duration: number;
  shop1: string;
  shop2: string;
}
