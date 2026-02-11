import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OrderItem } from "@/lib/types";
import { Check, X, AlertCircle } from "lucide-react";

interface ResultsTableProps {
  items: OrderItem[];
  onToggleAccept: (id: string) => void;
}

export function ResultsTable({ items, onToggleAccept }: ResultsTableProps) {
  // Only show items that have a recommendation change OR are Wonka publishers
  const filteredItems = items.filter(
    (item) => item.isWonka // Show all Wonka items for context, or just changes? Let's show all Wonka + changes.
  );

  return (
    <div className="rounded-md border bg-white shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-50/50">
          <TableRow>
            <TableHead className="w-[100px]">ISBN</TableHead>
            <TableHead>Titel</TableHead>
            <TableHead>Uitgever</TableHead>
            <TableHead className="text-center">Origineel</TableHead>
            <TableHead className="text-center">Advies</TableHead>
            <TableHead>Reden</TableHead>
            <TableHead className="text-right">Actie</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredItems.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                Geen relevante regels gevonden om weer te geven.
              </TableCell>
            </TableRow>
          ) : (
            filteredItems.map((item) => (
              <TableRow key={item.id} className={!item.accepted ? "opacity-50 bg-gray-50" : ""}>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {item.isbn}
                </TableCell>
                <TableCell className="font-medium max-w-[200px] truncate" title={item.title}>
                  {item.title}
                </TableCell>
                <TableCell className="max-w-[150px] truncate" title={item.publisher}>
                  {item.publisher}
                  {item.isWonka && (
                    <Badge variant="secondary" className="ml-2 text-[10px] bg-primary/10 text-primary border-0">
                      Wonka
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-center font-medium">
                  {item.originalQuantity}
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-2">
                    {item.suggestedQuantity !== item.originalQuantity ? (
                      <span className="font-bold text-primary text-lg">
                        {item.suggestedQuantity}
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        -
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-[250px]">
                  {item.reason}
                </TableCell>
                <TableCell className="text-right">
                  {item.suggestedQuantity !== item.originalQuantity && (
                    <Button
                      variant={item.accepted ? "outline" : "secondary"}
                      size="sm"
                      onClick={() => onToggleAccept(item.id)}
                      className="h-8 w-8 p-0 rounded-full"
                    >
                      {item.accepted ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <X className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
