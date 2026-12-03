"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckpointItemRelation, CheckpointWithItems } from "@/types/index";
import { deleteRaceAction } from "@/app/actions/races";

interface RaceLogisticsAccordionProps {
  race: { id: string; name: string; distance_km: number };
  isActive: boolean;
  eventId: string;
}

export function RaceLogisticsAccordion({
  race,
  isActive,
  eventId,
}: RaceLogisticsAccordionProps) {
  const supabase = createClient();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [checkpoints, setCheckpoints] = useState<CheckpointWithItems[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchCheckpoints = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("checkpoints")
      .select(
        `
        id,
        name,
        km,
        checkpoint_items (
          quantity,
          item_id,
          items!checkpoint_items_item_id_fkey (
            name,
            unit_price,
            unit
          )
        )
      `,
      )
      .eq("race_id", race.id)
      .order("km", { ascending: true });

    if (error) {
      console.error("Erreur Supabase :", error);
    }

    if (data) {
      // On formate proprement les données en garantissant que items soit un objet unique
      const formattedData: CheckpointWithItems[] = data.map(
        (cp: CheckpointWithItems) => ({
          id: cp.id,
          name: cp.name,
          km: cp.km,
          checkpoint_items: (cp.checkpoint_items || []).map(
            (ci: CheckpointItemRelation) => ({
              quantity: ci.quantity,
              item_id: ci.item_id,
              items: Array.isArray(ci.items)
                ? ci.items[0] || null
                : ci.items || null,
            }),
          ),
        }),
      );

      setCheckpoints(formattedData);
    }

    setLoading(false);
  };

  useEffect(() => {
    const handleRefresh = () => {
      if (isOpen) {
        fetchCheckpoints();
      }
    };

    window.addEventListener("refresh-logistics", handleRefresh);
    return () => {
      window.removeEventListener("refresh-logistics", handleRefresh);
    };
  }, [isOpen, race.id]);

  // Gérer l'ouverture/fermeture de la logistique sans déclencher la navigation
  const toggleLogistics = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isOpen && checkpoints.length === 0) {
      await fetchCheckpoints();
    }
    setIsOpen(!isOpen);
  };

  const deleteRace = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setErrorMsg(
        "セッションの有効期限が切れました。再度ログインしてください。",
      );
      return;
    }

    try {
      await deleteRaceAction(eventId, race.id, session.access_token);
    } catch (error) {
      console.error("レースの削除に失敗しました:", error);
    }
  };

  const handleCardClick = () => {
    router.push(`/events/${eventId}?raceId=${race.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className={`border rounded-lg transition-all overflow-hidden cursor-pointer ${
        isActive
          ? "border-primary bg-primary/5 ring-1 ring-primary"
          : "bg-slate-50/50 hover:bg-slate-100/80"
      }`}
    >
      <div className="p-3 flex items-center justify-between">
        <div>
          <h3 className="font-medium text-slate-900">{race.name}</h3>
          <p className="text-xs text-muted-foreground mt-1">
            {race.distance_km} km
          </p>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7 px-2 text-primary hover:bg-primary/10"
            onClick={toggleLogistics}
          >
            {isOpen ? "閉じる" : "ロジスティクス"}
            {isOpen ? (
              <ChevronUp className="w-3.5 h-3.5 ml-1" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 ml-1" />
            )}
          </Button>

          <Button
            variant="destructive"
            size="sm"
            className="text-xs h-7 hover:bg-destructive/10"
            onClick={deleteRace}
          >
            削除
          </Button>
        </div>
      </div>

      {isOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="border-t bg-white p-3 space-y-2.5 cursor-default"
        >
          {loading ? (
            <p className="text-xs text-center text-muted-foreground py-2">
              読み込み中...
            </p>
          ) : checkpoints.length > 0 ? (
            checkpoints.map((cp) => (
              <div
                key={cp.id}
                className="bg-slate-50 border rounded-md p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-primary" />
                    <span className="font-semibold text-xs text-slate-800">
                      {cp.name}
                    </span>
                  </div>
                  <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-bold">
                    Km {cp.km}
                  </span>
                </div>

                {cp.checkpoint_items && cp.checkpoint_items.length > 0 ? (
                  <div className="border-t pt-1.5 space-y-1">
                    {cp.checkpoint_items.map(
                      (ci: CheckpointItemRelation, idx: number) => {
                        const subtotal =
                          ci.quantity * Number(ci.items?.unit_price || 0);
                        return (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs"
                          >
                            <span className="text-slate-600">
                              <strong className="text-slate-900">
                                x{ci.quantity}
                              </strong>{" "}
                              {ci.items?.name}
                            </span>
                            <span className="font-medium text-slate-500">
                              ¥{subtotal.toFixed(2)}
                            </span>
                          </div>
                        );
                      },
                    )}
                  </div>
                ) : (
                  <p className="text-[11px] text-muted-foreground italic pt-0.5">
                    割り当てられたアイテムはありません。
                  </p>
                )}
              </div>
            ))
          ) : (
            <p className="text-xs text-center text-muted-foreground py-2">
              チェックポイントがありません。
            </p>
          )}
        </div>
      )}
    </div>
  );
}
