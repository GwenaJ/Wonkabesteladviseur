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
import { Check, X, AlertTriangle } from "lucide-react";
import { useState } from "react";

interface ResultsTableProps {
  items: OrderItem[];
  onToggleAccept: (id: string) => void;
  onChangeQuantity: (id: string, quantity: number) => void;
}

function QuantityInput({
  itemId,
  value,
  hasChange,
  onChangeQuantity,
}: {
  itemId: string;
  value: number;
  hasChange: boolean;
  onChangeQuantity: (id: string, quantity: number) => void;
}) {
  const [localValue, setLocalValue] = useState(String(value));
  const [isFocused, setIsFocused] = useState(false);

  const displayValue = isFocused ? localValue : String(value);

  return (
    <Input
      type="text"
      inputMode="numeric"
      value={displayValue}
      onFocus={() => {
        setLocalValue(String(value));
        setIsFocused(true);
      }}
      onChange={(e) => {
        const raw = e.target.value.replace(/[^0-9]/g, "");
        setLocalValue(raw);
        if (raw !== "") {
          const val = parseInt(raw, 10);
          if (!isNaN(val) && val >= 0) {
            onChangeQuantity(itemId, val);
          }
        }
      }}
      onBlur={() => {
        setIsFocused(false);
        if (localValue === "" || isNaN(parseInt(localValue, 10))) {
          setLocalValue(String(value));
        }
      }}
      className={`w-16 h-8 text-center font-bold text-lg p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${
        hasChange ? "text-primary border-primary/40 bg-white" : "text-muted-foreground border-transparent bg-transparent"
      }`}
      data-testid={`input-quantity-${itemId}`}
    />
  );
}

export function ResultsTable({ items, onToggleAccept, onChangeQuantity }: ResultsTableProps) {
  const wonkaItems = items.filter((item) => item.isWonka);

  const needsAttention = wonkaItems.filter(
    (item) => item.suggestedQuantity !== item.originalQuantity
  );
  const noChange = wonkaItems.filter(
    (item) => item.suggestedQuantity === item.originalQuantity
  );

  const sortedItems = [...needsAttention, ...noChange];

  const renderRow = (item: OrderItem) => {
    const hasChange = item.suggestedQuantity !== item.originalQuantity;
    return (
      <TableRow
        key={item.id}
        className={
          hasChange
            ? !item.accepted
              ? "opacity-50 bg-gray-50"
              : "bg-amber-50/60 border-l-4 border-l-amber-400"
            : ""
        }
        data-testid={`row-order-${item.id}`}
      >
        <TableCell className="text-center w-8 px-2">
          {hasChange && (
            <AlertTriangle className="h-4 w-4 text-amber-500 mx-auto" data-testid={`icon-attention-${item.id}`} />
          )}
        </TableCell>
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
            <QuantityInput
              itemId={item.id}
              value={item.suggestedQuantity}
              hasChange={hasChange}
              onChangeQuantity={onChangeQuantity}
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
  };

  return (
    <div className="space-y-3">
      {needsAttention.length > 0 && (
        <div className="flex items-center gap-2 px-1">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <span className="text-sm font-medium text-amber-700">
            {needsAttention.length} titel{needsAttention.length !== 1 ? "s" : ""} met advies — controleer het aantal en bevestig
          </span>
        </div>
      )}
      <div className="rounded-md border bg-white shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50/50">
            <TableRow>
              <TableHead className="w-8 px-2" data-testid="header-attention"></TableHead>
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
            {sortedItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                  Geen relevante regels gevonden om weer te geven.
                </TableCell>
              </TableRow>
            ) : (
              sortedItems.map(renderRow)
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
