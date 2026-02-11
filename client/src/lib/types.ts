export interface OrderItem {
  id: string;
  isbn: string;
  title: string;
  publisher: string;
  originalQuantity: number;
  isWonka: boolean;
  suggestedQuantity: number;
  reason: string;
  accepted: boolean;
}

export interface AnalysisSummary {
  totalRows: number;
  wonkaRows: number;
  recommendationsCount: {
    decrease: number;
    increase: number;
  };
  volumeImpact: number;
}

export const WONKA_PUBLISHERS = [
  "Ambo/Anthos B.V.",
  "Atlas Contact, Uitgeverij",
  "Bezige Bij b.v., Uitgeverij De",
  "Bruna Uitgevers B.V., A.W.",
  "HarperCollins Holland",
  "Luitingh-Sijthoff B.V., Uitgeverij",
  "Overamstel Uitgevers",
  "Prometheus, Uitgeverij",
  "Singel Uitgeverijen",
  "Uitgeverij Unieboek | Het Spectrum",
  "VBK Media",
  "WPG Kindermedia",
  "Xander Uitgevers B.V.",
  "Ambo/Anthos",
  "Atlas Contact",
  "De Bezige Bij",
  "BEZIGE BIJ",
  "A.W. Bruna",
  "Bruna",
  "HarperCollins",
  "Luitingh-Sijthoff",
  "Luitingh",
  "Singel",
  "Unieboek | Het Spectrum",
  "Unieboek",
  "Spectrum",
  "WPG",
  "Xander",
  "Prometheus",
];
