"use client";

import Image from "next/image";
import { Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ItemCardProps {
  name: string;
  unitPrice: number;
  imageUrl?: string;
  quantity: number;
  onQuantityChange: (newQty: number) => void;
}

export function ItemCard({
  name,
  unitPrice,
  imageUrl,
  quantity,
  onQuantityChange,
}: ItemCardProps) {
  const isSelected = quantity > 0;

  return (
    <div
      className={`relative flex flex-col justify-between p-3 rounded-xl border transition-all ${
        isSelected
          ? "border-green-300 bg-green-300/40 shadow-sm ring-1 ring-primary"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <div className="relative w-full h-8 mb-2 rounded-lg overflow-hidden bg-slate-100 flex items-center justify-center">
        {imageUrl ? (
          <Image src={imageUrl} alt={name} fill className="object-cover" />
        ) : (
          <span className="text-2xl">🍌</span>
        )}
      </div>

      <div className="mb-3">
        <h4 className="font-semibold text-sm leading-tight text-slate-900">
          {name}
        </h4>
        <p className="text-xs text-muted-foreground">
          ¥ {unitPrice.toFixed(2)} / 個
        </p>
      </div>

      {isSelected ? (
        <div className="flex items-center justify-between bg-white border rounded-lg p-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={() => onQuantityChange(quantity - 1)}
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>
          <span className="font-bold text-sm px-2">{quantity}</span>
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={() => onQuantityChange(quantity + 1)}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          variant="secondary"
          className="w-full text-xs"
          onClick={() => onQuantityChange(1)}
        >
          <Plus className="h-3 w-3 mr-1" /> 追加
        </Button>
      )}
    </div>
  );
}
