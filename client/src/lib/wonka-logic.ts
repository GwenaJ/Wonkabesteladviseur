import { OrderItem, WONKA_PUBLISHERS, AnalysisSummary } from "./types";
import * as XLSX from "xlsx";
import Fuse from "fuse.js";

// Fuse options for fuzzy matching
const fuseOptions = {
  includeScore: true,
  threshold: 0.4, // Sensitivity (0.0 = exact match, 1.0 = match anything)
};

const fuse = new Fuse(WONKA_PUBLISHERS, fuseOptions);

export const isWonkaPublisher = (publisherName: string): boolean => {
  if (!publisherName) return false;
  
  // 1. Direct match (case insensitive)
  const normalized = publisherName.toLowerCase().trim();
  if (WONKA_PUBLISHERS.some(p => p.toLowerCase() === normalized)) return true;

  // 2. Fuzzy match
  const results = fuse.search(publisherName);
  return results.length > 0;
};

export const analyzeOrder = (file: File): Promise<OrderItem[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON
        const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

        const analyzedItems: OrderItem[] = jsonData.map((row, index) => {
          // Normalize keys (handle different column names slightly)
          const isbn = row["EAN"] || row["ISBN"] || row["isbn"] || row["ean"] || "";
          const title = row["Titel"] || row["titel"] || row["Title"] || "";
          const publisher = row["Uitgever"] || row["uitgever"] || row["Publisher"] || "";
          const quantity = parseInt(row["Aantal"] || row["aantal"] || row["Quantity"] || "0", 10);

          const isWonka = isWonkaPublisher(publisher);
          let suggestedQuantity = quantity;
          let reason = "";

          // Logic for Wonka publishers
          if (isWonka) {
            if (quantity === 2) {
              suggestedQuantity = 1;
              reason = "Bespaar kosten: 1 ex bestellen is goedkoper dan 2";
            } else if (quantity === 3) {
              suggestedQuantity = 4;
              reason = "DUD→DIO wissel: bestel 4 i.p.v. 3 — uitgever betaalt";
            } else if (quantity >= 4) {
               reason = "Al optimal, de uitgever betaalt";
            } else if (quantity === 1) {
               reason = "Al optimal, laagste kosten";
            }
          } else {
            reason = "Niet-Wonka uitgever";
          }

          return {
            id: `row-${index}-${Date.now()}`,
            isbn: String(isbn),
            title: String(title),
            publisher: String(publisher),
            originalQuantity: quantity,
            isWonka,
            suggestedQuantity,
            reason,
            accepted: true, // Default to accepting suggestions
          };
        });

        resolve(analyzedItems);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};

export const getAnalysisSummary = (items: OrderItem[]): AnalysisSummary => {
  let wonkaRows = 0;
  let decrease = 0;
  let increase = 0;
  let volumeImpact = 0;

  items.forEach(item => {
    if (item.isWonka) wonkaRows++;
    
    // Only count active recommendations where quantity changes
    if (item.suggestedQuantity !== item.originalQuantity) {
      if (item.suggestedQuantity < item.originalQuantity) {
        decrease++;
      } else {
        increase++;
      }
      volumeImpact += (item.suggestedQuantity - item.originalQuantity);
    }
  });

  return {
    totalRows: items.length,
    wonkaRows,
    recommendationsCount: {
      decrease,
      increase
    },
    volumeImpact
  };
};

export const exportToExcel = (items: OrderItem[], originalFileName: string) => {
  const exportData = items.map(item => ({
    EAN: item.isbn,
    Titel: item.title,
    Uitgever: item.publisher,
    Original_Aantal: item.originalQuantity,
    Wonka: item.isWonka ? "Ja" : "Nee",
    Aanbeveling_Aantal: item.accepted ? item.suggestedQuantity : item.originalQuantity,
    Reden: item.reason
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Advies");

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  const fileName = `${originalFileName.replace(/\.[^/.]+$/, "")}_wonka_advies_${timestamp}.xlsx`;
  
  XLSX.writeFile(workbook, fileName);
};
