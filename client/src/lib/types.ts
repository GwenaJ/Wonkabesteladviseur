export interface OrderItem {
  id: string; // Unique ID for React keys
  isbn: string;
  title: string;
  publisher: string;
  originalQuantity: number;
  isWonka: boolean;
  suggestedQuantity: number;
  reason: string;
  accepted: boolean; // User accepts the suggestion
}

export interface AnalysisSummary {
  totalRows: number;
  wonkaRows: number;
  recommendationsCount: {
    decrease: number; // 2 -> 1
    increase: number; // 3 -> 4
  };
  volumeImpact: number; // Net change in total books
}

export const WONKA_PUBLISHERS = [
  "Ambo/Anthos",
  "Overamstel Uitgevers",
  "Singel Uitgeverijen",
  "De Bezige Bij",
  "VBK Media",
  "Atlas Contact",
  "Unieboek | Het Spectrum",
  "A.W. Bruna",
  "Luitingh-Sijthoff",
  "WPG Kindermedia",
  "Xander Uitgevers",
  "Brave New Books",
  "VBK - Houtekiet",
  // Variations commonly seen
  "Bezige Bij",
  "Ambo Anthos",
  "Singel",
  "Unieboek",
  "Spectrum",
  "Bruna",
  "Luitingh",
  "Sijthoff",
  "WPG",
  "Xander",
  "Brave New",
  "Houtekiet"
];
