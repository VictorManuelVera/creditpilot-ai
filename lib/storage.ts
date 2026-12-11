// Demo applications are saved only in the browser (localStorage). No server, no database.
import type { Product } from "./scoring";
import type { RuleId } from "./rules";

export type Application = {
  id: string;
  date: string; // ISO date
  customer: string;
  product: Product;
  value: number;
  status: "approved" | "rejected";
  platform: string | null; // platform that approved, if any
  timeSeconds: number;
  reasons?: RuleId[]; // basic requirements that failed, if any
  sample?: boolean;
};

const STORAGE_KEY = "creditpilot-applications";

export const SAMPLE_APPLICATIONS: Application[] = [
  { id: "s1", date: "2026-12-01T10:12:00", customer: "Laura Gómez", product: "motorcycle", value: 7_900_000, status: "approved", platform: "Progreser", timeSeconds: 14, sample: true },
  { id: "s2", date: "2026-12-02T15:40:00", customer: "Andrés Rojas", product: "appliance", value: 2_300_000, status: "approved", platform: "Sistecrédito", timeSeconds: 9, sample: true },
  { id: "s3", date: "2026-12-03T09:05:00", customer: "Camila Torres", product: "motorcycle", value: 12_500_000, status: "rejected", platform: null, timeSeconds: 4, reasons: ["capacity", "downPayment"], sample: true },
  { id: "s4", date: "2026-12-04T11:27:00", customer: "Jhon Pérez", product: "motorcycle", value: 6_800_000, status: "approved", platform: "Galgo", timeSeconds: 17, sample: true },
  { id: "s5", date: "2026-12-05T16:50:00", customer: "María Fernanda Ruiz", product: "appliance", value: 3_100_000, status: "approved", platform: "Brilla", timeSeconds: 12, sample: true },
  { id: "s6", date: "2026-12-06T13:15:00", customer: "Carlos Mejía", product: "motorcycle", value: 9_400_000, status: "approved", platform: "ADI", timeSeconds: 22, sample: true },
  { id: "s7", date: "2026-12-08T10:45:00", customer: "Sofía Castaño", product: "appliance", value: 1_800_000, status: "approved", platform: "Sistecrédito", timeSeconds: 8, sample: true },
  { id: "s8", date: "2026-12-09T17:30:00", customer: "Diego Herrera", product: "motorcycle", value: 15_200_000, status: "approved", platform: "Banco de Bogotá", timeSeconds: 26, sample: true },
];

export function loadDemoApplications(): Application[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Application[]) : [];
  } catch {
    return [];
  }
}

export function saveDemoApplication(app: Application) {
  const all = loadDemoApplications();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([app, ...all]));
}

export function clearDemoApplications() {
  localStorage.removeItem(STORAGE_KEY);
}
