import { OrderItem, WONKA_PUBLISHERS, AnalysisSummary } from "./types";
import * as XLSX from "xlsx";
import Fuse from "fuse.js";

interface PublisherRecord {
  name: string;
  inWonka: boolean;
}

let allPublishers: PublisherRecord[] = [];
let fuseInstance: Fuse<PublisherRecord> | null = null;

export function setAllPublishers(publishers: PublisherRecord[]) {
  allPublishers = publishers;
  fuseInstance = null;
}

export function setPublishers(publishers: string[]) {
  setAllPublishers(publishers.map(name => ({ name, inWonka: true })));
}

function getFuse(): Fuse<PublisherRecord> {
  if (!fuseInstance) {
    if (allPublishers.length > 0) {
      fuseInstance = new Fuse(allPublishers, {
        keys: ["name"],
        includeScore: true,
        threshold: 0.3,
      });
    } else {
      const fallback = WONKA_PUBLISHERS.map(name => ({ name, inWonka: true }));
      fuseInstance = new Fuse(fallback, {
        keys: ["name"],
        includeScore: true,
        threshold: 0.3,
      });
    }
  }
  return fuseInstance;
}

export const isWonkaPublisher = (publisherName: string): boolean => {
  if (!publisherName) return false;

  const normalized = publisherName.toLowerCase().trim();

  if (allPublishers.length > 0) {
    const exactMatch = allPublishers.find(
      (p) => p.name.toLowerCase() === normalized
    );
    if (exactMatch) return exactMatch.inWonka;

    const results = getFuse().search(publisherName);
    if (results.length > 0 && results[0].score !== undefined && results[0].score < 0.3) {
      return results[0].item.inWonka;
    }

    return false;
  }

  if (WONKA_PUBLISHERS.some((p) => p.toLowerCase() === normalized)) return true;

  const fallbackFuse = new Fuse(WONKA_PUBLISHERS, {
    includeScore: true,
    threshold: 0.3,
  });
  const results = fallbackFuse.search(publisherName);
  return results.length > 0 && results[0].score !== undefined && results[0].score < 0.3;
};

function findColumn(headers: string[], candidates: string[]): string | null {
  const lowerCandidates = candidates.map(c => c.toLowerCase());
  for (const header of headers) {
    const lowerHeader = header.toLowerCase().trim();
    if (lowerCandidates.includes(lowerHeader)) return header;
  }
  for (const header of headers) {
    const lowerHeader = header.toLowerCase().trim();
    for (const candidate of lowerCandidates) {
      if (lowerHeader.includes(candidate) || candidate.includes(lowerHeader)) return header;
    }
  }
  return null;
}

export const analyzeOrder = (file: File): Promise<OrderItem[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          resolve([]);
          return;
        }

        const headers = Object.keys(jsonData[0]);
        console.log("Detected columns:", headers);

        const isbnCol = findColumn(headers, ["ean", "isbn", "ean/isbn", "isbn/ean", "barcode", "artikelnummer"]);
        const titleCol = findColumn(headers, ["titel", "title", "omschrijving", "boektitel", "artikelomschrijving"]);
        const publisherCol = findColumn(headers, ["uitgever", "publisher", "uitgevernaam", "leverancier"]);
        const quantityCol = findColumn(headers, ["aantal", "quantity", "qty", "besteld", "bestel", "bestellen", "aant", "ex"]);

        console.log("Mapped columns:", { isbn: isbnCol, title: titleCol, publisher: publisherCol, quantity: quantityCol });

        const analyzedItems: OrderItem[] = jsonData.map((row, index) => {
          const isbn = isbnCol ? String(row[isbnCol] ?? "") : "";
          const title = titleCol ? String(row[titleCol] ?? "") : "";
          const publisher = publisherCol ? String(row[publisherCol] ?? "") : "";
          const rawQty = quantityCol ? row[quantityCol] : 0;
          const quantity = typeof rawQty === "number" ? rawQty : parseInt(String(rawQty || "0"), 10);

          const isWonka = isWonkaPublisher(publisher);
          let suggestedQuantity = quantity;
          let reason = "";

          if (isWonka) {
            if (quantity === 2) {
              suggestedQuantity = 1;
              reason = "Bespaar kosten: 1 ex bestellen is goedkoper dan 2";
            } else if (quantity === 3) {
              suggestedQuantity = 4;
              reason =
                "DUD→DIO wissel: bestel 4 i.p.v. 3 — uitgever betaalt";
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
            accepted: true,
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

  items.forEach((item) => {
    if (item.isWonka) wonkaRows++;

    if (item.suggestedQuantity !== item.originalQuantity) {
      if (item.suggestedQuantity < item.originalQuantity) {
        decrease++;
      } else {
        increase++;
      }
      volumeImpact += item.suggestedQuantity - item.originalQuantity;
    }
  });

  return {
    totalRows: items.length,
    wonkaRows,
    recommendationsCount: {
      decrease,
      increase,
    },
    volumeImpact,
  };
};

export const exportToExcel = (items: OrderItem[], originalFileName: string) => {
  const exportData = items.map((item) => ({
    EAN: item.isbn,
    Titel: item.title,
    Uitgever: item.publisher,
    Original_Aantal: item.originalQuantity,
    Wonka: item.isWonka ? "Ja" : "Nee",
    Aanbeveling_Aantal: item.accepted
      ? item.suggestedQuantity
      : item.originalQuantity,
    Reden: item.reason,
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Advies");

  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-")
    .slice(0, 19);
  const fileName = `${originalFileName.replace(/\.[^/.]+$/, "")}_wonka_advies_${timestamp}.xlsx`;

  XLSX.writeFile(workbook, fileName);
};
