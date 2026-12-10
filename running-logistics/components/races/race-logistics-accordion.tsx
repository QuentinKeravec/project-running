"use client";

import { useCallback, useEffect, useState, useMemo } from "react";
import { ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { deleteRaceAction } from "@/app/actions/races";
import { type CheckpointWithItem } from "@/lib/schemas/checkpoint";
import { getCheckpoints } from "@/lib/api/races";

type GroupedCheckpoint = {
  checkpoint_id: string;
  checkpoint_name: string;
  km: number;
  items: CheckpointWithItem[];
};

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
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [checkpoints, setCheckpoints] = useState<CheckpointWithItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchCheckpoints = useCallback(async () => {
    setIsLoading(true);

    try {
      const data = await getCheckpoints(race.id);
      if (data) setCheckpoints(data);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "不明なエラー");
    } finally {
      setIsLoading(false);
    }
  }, [race.id]);

  useEffect(() => {
    const handleRefresh = () => {
      if (isOpen) {
        void fetchCheckpoints();
      }
    };

    window.addEventListener("refresh-logistics", handleRefresh);
    return () => {
      window.removeEventListener("refresh-logistics", handleRefresh);
    };
  }, [isOpen, fetchCheckpoints]);

  // Gérer l'ouverture/fermeture de la logistique sans déclencher la navigation
  const toggleLogistics = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!isOpen && checkpoints.length === 0) {
      await fetchCheckpoints();
    }
    setIsOpen(!isOpen);
  };

  const deleteRace = async () => {
    try {
      await deleteRaceAction(eventId, race.id);
    } catch (error) {
      console.error("レースの削除に失敗しました:", error);
    }
  };

  const handleCardClick = () => {
    router.push(`/events/${eventId}?raceId=${race.id}`);
  };

  const groupedCheckpoints = useMemo<GroupedCheckpoint[]>(() => {
    const map = new Map<string, GroupedCheckpoint>();

    for (const row of checkpoints) {
      let group = map.get(row.checkpoint_id);
      if (!group) {
        group = {
          checkpoint_id: row.checkpoint_id,
          checkpoint_name: row.checkpoint_name,
          km: row.km,
          items: [],
        };
        map.set(row.checkpoint_id, group);
      }
      group.items.push(row);
    }

    return Array.from(map.values()).sort((a, b) => a.km - b.km);
  }, [checkpoints]);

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
          {isLoading ? (
            <p className="text-xs text-center text-muted-foreground py-2">
              読み込み中...
            </p>
          ) : groupedCheckpoints.length > 0 ? (
            groupedCheckpoints.map((cp) => (
              <div
                key={cp.checkpoint_id}
                className="bg-slate-50 border rounded-md p-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-primary" />
                    <span className="font-semibold text-xs text-slate-800">
                      {cp.checkpoint_name}
                    </span>
                  </div>
                  <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-bold">
                    Km {cp.km}
                  </span>
                </div>

                {cp.items.length > 0 ? (
                  <div className="border-t pt-1.5 space-y-1">
                    {cp.items.map((item) => {
                      const subtotal =
                        item.quantity * Number(item.unit_price ?? 0);
                      return (
                        <div
                          key={`${item.checkpoint_id}-${item.item_id}`}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-slate-600">
                            <strong className="text-slate-900">
                              x{item.quantity}
                            </strong>{" "}
                            {item.item_name}
                          </span>
                          <span className="font-medium text-slate-500">
                            ¥{subtotal.toLocaleString("ja-JP")}
                          </span>
                        </div>
                      );
                    })}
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
