import { useState, useEffect } from "react";
import { FileUpload } from "@/components/FileUpload";
import { SummaryDashboard } from "@/components/SummaryDashboard";
import { ResultsTable } from "@/components/ResultsTable";
import {
  analyzeOrder,
  getAnalysisSummary,
  exportToExcel,
  setAllPublishers,
} from "@/lib/wonka-logic";
import { OrderItem } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Database,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [originalFileName, setOriginalFileName] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [step, setStep] = useState<"upload" | "review">("upload");
  const [dbStatus, setDbStatus] = useState<
    "loading" | "connected" | "disconnected" | "fallback"
  >("loading");
  const [publisherCount, setPublisherCount] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    async function loadPublishers() {
      try {
        const [wonkaRes, allRes] = await Promise.all([
          fetch("/api/publishers"),
          fetch("/api/all-publishers"),
        ]);
        if (!wonkaRes.ok || !allRes.ok) throw new Error("API error");
        const wonkaData = await wonkaRes.json();
        const allData = await allRes.json();
        if (allData.publishers && allData.publishers.length > 0) {
          setAllPublishers(
            allData.publishers.map((p: any) => ({
              name: p.name,
              inWonka: p.inWonka,
            }))
          );
          setPublisherCount(wonkaData.publishers?.length || 0);
          setDbStatus("connected");
        } else {
          setDbStatus("fallback");
        }
      } catch {
        setDbStatus("fallback");
      }
    }
    loadPublishers();
  }, []);

  const handleFileSelect = async (file: File) => {
    setIsAnalyzing(true);
    setOriginalFileName(file.name);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const analyzedItems = await analyzeOrder(file);
      setItems(analyzedItems);
      setStep("review");

      toast({
        title: "Analyse voltooid",
        description: `${analyzedItems.length} regels succesvol verwerkt.`,
        duration: 3000,
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Fout bij verwerken",
        description:
          "Kon het bestand niet lezen. Zorg voor een geldig Excel of CSV bestand met de juiste kolomnamen.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleAccept = (id: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, accepted: !item.accepted };
        }
        return item;
      })
    );
  };

  const handleChangeQuantity = (id: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          return { ...item, suggestedQuantity: quantity, accepted: true };
        }
        return item;
      })
    );
  };

  const handleDownload = () => {
    try {
      exportToExcel(items, originalFileName);
      toast({
        title: "Download gestart",
        description: "Het bestelbestand wordt gedownload.",
      });
    } catch (error) {
      toast({
        title: "Fout bij downloaden",
        description: "Er ging iets mis bij het genereren van het bestand.",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    setItems([]);
    setStep("upload");
    setOriginalFileName("");
  };

  const summary = getAnalysisSummary(items);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center text-white font-bold text-lg">
              W
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">
                Wonka besteladviseur
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                Kostoptimaal bestellen
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {dbStatus === "loading" && (
              <Badge
                variant="secondary"
                className="text-xs gap-1.5 animate-pulse"
              >
                <Database className="w-3 h-3" />
                Verbinden...
              </Badge>
            )}
            {dbStatus === "connected" && (
              <Badge
                variant="secondary"
                className="text-xs gap-1.5 bg-green-50 text-green-700 border-green-200"
              >
                <CheckCircle2 className="w-3 h-3" />
                {publisherCount} Wonka uitgevers
              </Badge>
            )}
            {dbStatus === "fallback" && (
              <Badge
                variant="secondary"
                className="text-xs gap-1.5 bg-yellow-50 text-yellow-700 border-yellow-200"
              >
                <AlertCircle className="w-3 h-3" />
                Lokale lijst actief
              </Badge>
            )}
            {dbStatus === "disconnected" && (
              <Badge
                variant="secondary"
                className="text-xs gap-1.5 bg-red-50 text-red-700 border-red-200"
              >
                <XCircle className="w-3 h-3" />
                DB niet bereikbaar
              </Badge>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <AnimatePresence mode="wait">
          {step === "upload" ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-[60vh]"
            >
              <div className="text-center mb-8 max-w-lg">
                <h2 className="text-3xl font-bold text-gray-900 mb-3">
                  Optimaliseer je bestellijst
                </h2>
                <p className="text-gray-500 text-lg">
                  Upload je Excel-bestand en de tool berekent direct waar je
                  kunt besparen op leveringskosten.
                </p>
              </div>

              <FileUpload
                onFileSelect={handleFileSelect}
                isAnalyzing={isAnalyzing}
              />

              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl w-full text-center">
                <div className="p-4 rounded-lg bg-white border border-gray-100 shadow-sm">
                  <div className="font-bold text-primary mb-1">Stap 1</div>
                  <div className="text-sm text-gray-600">
                    Upload je bestellijst (.xlsx of .csv).
                    <br />Zie hier voor het juiste{" "}
                    <a
                      href="/Input_template.xlsx"
                      download
                      className="text-primary underline underline-offset-2 hover:text-primary/80"
                      data-testid="link-download-template"
                    >
                      formaat
                    </a>.
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-white border border-gray-100 shadow-sm">
                  <div className="font-bold text-primary mb-1">Stap 2</div>
                  <div className="text-sm text-gray-600">
                    Ontvang advies over de optimale bestelaantallen en bevestig de aanbeveling.
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-white border border-gray-100 shadow-sm">
                  <div className="font-bold text-primary mb-1">Stap 3</div>
                  <div className="text-sm text-gray-600">
                    Download de geoptimaliseerde lijst voor het plaatsen van de bestelling.
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="review"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Analyse resultaat
                  </h2>
                  <p className="text-muted-foreground">
                    Controleer de aanbevelingen voordat je downloadt.
                  </p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button
                    variant="outline"
                    onClick={handleReset}
                    className="flex-1 sm:flex-none"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Nieuwe upload
                  </Button>
                  <Button
                    onClick={handleDownload}
                    className="flex-1 sm:flex-none shadow-lg shadow-primary/20"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Excel bestand
                  </Button>
                </div>
              </div>

              <SummaryDashboard summary={summary} />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    Gedetailleerd overzicht
                    <span className="text-xs font-normal text-muted-foreground bg-gray-100 px-2 py-1 rounded-full">
                      Alleen Wonka titels
                    </span>
                  </h3>
                </div>

                <Alert className="bg-blue-50 border-blue-100 text-blue-800">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertTitle>Automatische filtering</AlertTitle>
                  <AlertDescription className="text-blue-700">
                    Niet-Wonka uitgevers worden ongewijzigd meegenomen in de
                    download, maar zijn hier verborgen voor
                    overzichtelijkheid.
                  </AlertDescription>
                </Alert>

                <ResultsTable
                  items={items}
                  onToggleAccept={handleToggleAccept}
                  onChangeQuantity={handleChangeQuantity}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
