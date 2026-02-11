import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, TrendingDown, TrendingUp, BookOpen, Truck } from "lucide-react";
import { AnalysisSummary } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface SummaryDashboardProps {
  summary: AnalysisSummary;
}

export function SummaryDashboard({ summary }: SummaryDashboardProps) {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  const wonkaPercentage = summary.totalRows > 0 
    ? ((summary.wonkaRows / summary.totalRows) * 100).toFixed(1) 
    : "0";

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
    >
      <motion.div variants={item}>
        <Card className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Verwerkte regels
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.totalRows}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {summary.wonkaRows} Wonka uitgevers ({wonkaPercentage}%)
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card className="border-l-4 border-l-green-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingDown className="w-4 h-4" /> DUD Besparingen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{summary.recommendationsCount.decrease}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Regels gewijzigd van 2 naar 1 ex.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card className="border-l-4 border-l-orange-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Truck className="w-4 h-4" /> DUD → DIO Wissels
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{summary.recommendationsCount.increase}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Regels gewijzigd van 3 naar 4 ex.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={item}>
        <Card className="border-l-4 border-l-purple-500 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Volume Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {summary.volumeImpact > 0 ? "+" : ""}{summary.volumeImpact}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Netto verandering in aantal boeken
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
