"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { Checkpoint, Category } from "@/types/index";
import { ItemCard } from "@/components/item-card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { itemSchema, Item } from "@/lib/schemas/item";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { useRouter } from "next/navigation";
import { fetchCategories } from "@/lib/api/categories";
import { fetchCheckpointItems, fetchItems } from "@/lib/api/items";
import { deleteCheckpointItemsAction } from "@/app/actions/checkpoints";

interface CheckpointSheetProps {
  checkpoint: Checkpoint | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CheckpointSheet({
  checkpoint,
  isOpen,
  onClose,
}: CheckpointSheetProps) {
  const supabase = createClient();
  const [catalogItems, setCatalogItems] = useState<Item[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [isCreatingItem, setIsCreatingItem] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      name: "",
      unit_price: "",
      unit: "個",
      image_url: null,
    },
  });

  useEffect(() => {
    const getCategories = async () => {
      try {
        const data = await fetchCategories();
        if (data) setCategories(data);
      } catch (err) {
        const message = err instanceof Error ? err.message : "不明なエラー";
        setErrorMsg(message);
      }
    };
    void getCategories();
  }, []);

  useEffect(() => {
    if (!checkpoint || !isOpen) return;

    const fetchData = async () => {
      try {
        const items = await fetchItems();
        if (items) setCatalogItems(items);
      } catch (err) {
        const message = err instanceof Error ? err.message : "不明なエラー";
        setErrorMsg(message);
      }

      try {
        const existing = await fetchCheckpointItems(checkpoint.id);
        if (existing) {
          const qtyMap: Record<string, number> = {};
          existing.forEach((row) => {
            qtyMap[row.item_id] = row.quantity;
          });
          setQuantities(qtyMap);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "不明なエラー";
        setErrorMsg(message);
      }
    };

    fetchData();
  }, [checkpoint, isOpen]);

  const handleQuantityChange = (itemId: string, newQty: number) => {
    setQuantities((prev) => ({
      ...prev,
      [itemId]: Math.max(0, newQty),
    }));
  };

  const handleSave = async () => {
    if (!checkpoint) return;

    const payload = Object.entries(quantities)
      .filter(([_, qty]) => qty > 0)
      .map(([itemId, qty]) => ({
        checkpoint_id: checkpoint.id,
        item_id: itemId,
        quantity: qty,
      }));

    try {
      deleteCheckpointItemsAction(checkpoint.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : "不明なエラー";
      setErrorMsg(message);
    }

    if (payload.length > 0) {
      const { error } = await supabase.from("checkpoint_items").insert(payload);
      if (error) {
        toast.error("保存に失敗しました");
        return;
      }
    }

    toast.success("エイドステーションを更新しました！");
    onClose();

    router.refresh();

    window.dispatchEvent(new CustomEvent("refresh-logistics"));
  };

  const onSubmit = async (values: Item) => {
    const { data: newItem, error } = await supabase
      .from("items")
      .insert(values)
      .select()
      .single();

    if (error) {
      toast.error("作成に失敗しました");
    } else {
      toast.success("アイテムを作成しました！");
      setCatalogItems((prev) => [...prev, newItem]);
      reset();
    }
  };

  return (
    <Sheet key={checkpoint?.id} open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-100 sm:w-135 overflow-y-auto flex flex-col justify-between">
        <div>
          <SheetHeader className="mb-4">
            <SheetTitle>エイド : {checkpoint?.name}</SheetTitle>
            <SheetDescription>
              このポイントに輸送するアイテムの数量を調整してください。
            </SheetDescription>
          </SheetHeader>

          <div className="flex items-center justify-between mb-3 px-3">
            <h3 className="text-sm font-semibold text-slate-700">
              利用可能なアイテム
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCreatingItem(!isCreatingItem)}
            >
              {isCreatingItem ? "キャンセル" : "+ 新規アイテム"}
            </Button>
          </div>

          {isCreatingItem && (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="bg-slate-50 border p-3 rounded-xl mb-4 space-y-3"
            >
              <p className="text-xs font-medium text-slate-900">
                グローバル品目を新規作成
              </p>
              <div className="space-y-2">
                <Input
                  placeholder="品名・アイテム名（例：エナジージェル）"
                  {...register("name")}
                  required
                  className="h-8 text-sm bg-white"
                />
                <Combobox items={categories}>
                  <ComboboxInput placeholder="カテゴリーを選択" showClear />
                  <ComboboxContent>
                    <ComboboxEmpty>カテゴリーがありません。</ComboboxEmpty>
                    <ComboboxList>
                      {(cat) => (
                        <ComboboxItem key={cat.id} value={cat.name}>
                          {cat.name}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    step="1"
                    placeholder="単価 (円)"
                    {...register("unit_price")}
                    className="h-8 text-sm bg-white"
                  />
                  <Button type="submit" size="sm" className="h-8">
                    追加
                  </Button>
                </div>
              </div>
            </form>
          )}

          <div className="grid grid-cols-2 gap-3 py-2 px-2">
            {catalogItems.map((item: Item) => (
              <ItemCard
                key={item.id}
                name={item.name}
                unitPrice={item.unit_price}
                imageUrl={item.image_url}
                quantity={quantities[item.id] || 0}
                onQuantityChange={(newQty) =>
                  handleQuantityChange(item.id, newQty)
                }
              />
            ))}
          </div>
        </div>

        {(() => {
          const selectedItems = catalogItems.filter(
            (item) => (quantities[item.id] || 0) > 0,
          );
          const totalPrice = selectedItems.reduce(
            (acc, item) =>
              acc + (quantities[item.id] || 0) * Number(item.unit_price || 0),
            0,
          );

          return (
            <SheetFooter className="border-t pt-4 mt-4 flex-col gap-4 sm:flex-col">
              {selectedItems.length > 0 ? (
                <div className="w-full max-h-36 overflow-y-auto space-y-2 pr-1">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    エイドの品目 :
                  </p>
                  {selectedItems.map((item) => {
                    const qty = quantities[item.id];
                    const subtotal = qty * Number(item.unit_price || 0);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between text-sm bg-slate-50 p-2 rounded-md"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="truncate">{item.name}</span>
                          <span className="font-bold text-primary">x{qty}</span>
                        </div>
                        <span className="font-medium text-muted-foreground shrink-0">
                          ¥ {subtotal.toFixed(2)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground text-center py-1">
                  現在選択されているアイテムはありません。
                </p>
              )}

              <div className="w-full border-t pt-3">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold">合計費用</span>
                  <span className="text-base font-extrabold text-primary">
                    ¥ {totalPrice.toFixed(2)}
                  </span>
                </div>

                <Button className="w-full" onClick={handleSave}>
                  エイドを保存
                </Button>
              </div>
            </SheetFooter>
          );
        })()}
      </SheetContent>
    </Sheet>
  );
}
