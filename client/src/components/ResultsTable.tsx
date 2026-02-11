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
import { Input } from "@/components/ui/input";
import { OrderItem } from "@/lib/types";
import { Check, X } from "lucide-react";

interface ResultsTableProps {
  items: OrderItem[];
  onToggleAccept: (id: string) => void;
  onChangeQuantity: (id: string, quantity: number) => void;
}

export function ResultsTable({ items, onToggleAccept, onChangeQuantity }: ResultsTableProps) {
  const filteredItems = items.filter(
    (item) => item.isWonka
  );

  return (
    <div className="rounded-md border bg-white shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-gray-50/50">
          <TableRow>
            <TableHead className="w-[100px]" data-testid="header-isbn">ISBN</TableHead>
            <TableHead data-testid="header-titel">Titel</TableHead>
            <TableHead data-testid="header-uitgever">Uitgever</TableHead>
            <TableHead className="text-center" data-testid="header-origineel">Origineel</TableHead>
            <TableHead className="text-center" data-testid="header-advies">Advies</TableHead>
            <TableHead data-testid="header-reden">Reden</TableHead>
            <TableHead className="text-right" data-testid="header-actie">Actie</TableHead>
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
            filteredItems.map((item) => {
              const hasChange = item.suggestedQuantity !== item.originalQuantity;
              return (
                <TableRow
                  key={item.id}
                  className={!item.accepted && hasChange ? "opacity-50 bg-gray-50" : ""}
                  data-testid={`row-order-${item.id}`}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground" data-testid={`text-isbn-${item.id}`}>
                    {item.isbn}
                  </TableCell>
                  <TableCell className="font-medium max-w-[200px] truncate" title={item.title} data-testid={`text-title-${item.id}`}>
                    {item.title}
                  </TableCell>
                  <TableCell className="max-w-[150px] truncate" title={item.publisher}>
                    {item.publisher}
                    {item.isWonka && (
                      <Badge variant="secondary" className="ml-2 text-[10px] bg-primary/10 text-primary border-0" data-testid={`badge-wonka-${item.id}`}>
                        Wonka
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center font-medium" data-testid={`text-original-qty-${item.id}`}>
                    {item.originalQuantity}
                  </TableCell>
                  <TableCell className="text-center" data-testid={`cell-suggested-qty-${item.id}`}>
                    <div className="flex items-center justify-center">
                      <Input
                        type="number"
                        min={0}
                        value={item.suggestedQuantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (!isNaN(val) && val >= 0) {
                            onChangeQuantity(item.id, val);
                          }
                        }}
                        className="w-16 h-8 text-center font-bold text-primary text-lg p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        data-testid={`input-quantity-${item.id}`}
                      />
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[250px]" data-testid={`text-reason-${item.id}`}>
                    {item.reason}
                  </TableCell>
                  <TableCell className="text-right">
                    {hasChange && (
                      <Button
                        variant={item.accepted ? "outline" : "secondary"}
                        size="sm"
                        onClick={() => onToggleAccept(item.id)}
                        className="h-8 w-8 p-0 rounded-full"
                        data-testid={`button-toggle-${item.id}`}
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
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
