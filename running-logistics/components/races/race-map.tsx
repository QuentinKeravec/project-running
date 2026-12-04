"use client";

import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import RouteAutoZoom from "@/components/auto-zoom";
import { CheckpointSheet } from "@/components/checkpoint-sheet";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createCheckpointSchema,
  CreateCheckpointInput,
  type Checkpoint,
} from "@/lib/schemas/checkpoint";
import { useRouter } from "next/navigation";
import { updateRaceRouteGeometryAction } from "@/app/actions/races";
import { fetchCheckpoints } from "@/lib/api/checkpoints";
import {
  createCheckpointAction,
  deleteCheckpointAction,
} from "@/app/actions/checkpoints";
import { CreateCheckpointExtra } from "@/types";
import { access } from "fs";

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface RaceMapProps {
  race: {
    id: string;
    event_id: string;
    name: string;
    distance_km: number;
    type: string;
  };
}

function MapEventsHandler({
  mode,
  onAddRoutePoint,
  onAddCheckpointLocation,
}: {
  mode: "view" | "draw" | "checkpoint";
  onAddRoutePoint: (latlng: [number, number]) => void;
  onAddCheckpointLocation: (latlng: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      if (mode === "draw") {
        onAddRoutePoint([e.latlng.lat, e.latlng.lng]);
      } else if (mode === "checkpoint") {
        onAddCheckpointLocation([e.latlng.lat, e.latlng.lng]);
      }
    },
  });
  return null;
}

export function RaceMap({ race }: RaceMapProps) {
  const raceId = race.id;
  const supabase = createClient();
  const fukuokaCenter: [number, number] = [33.5902, 130.4017];

  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [mode, setMode] = useState<"view" | "draw" | "checkpoint">("view");

  const [pendingCpPos, setPendingCpPos] = useState<[number, number] | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [selectedCheckpoint, setSelectedCheckpoint] =
    useState<Checkpoint | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createCheckpointSchema),
    defaultValues: {
      name: "",
      type: "",
      km: "",
    },
  });

  useEffect(() => {
    async function fetchRaceData() {
      let errorMessage: string | null = null;

      setRouteCoords([]);
      setCheckpoints([]);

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
        const cpData = await fetchCheckpoints(raceId, session.access_token);
        setCheckpoints(cpData);
      } catch (err) {
        errorMessage = err instanceof Error ? err.message : "不明なエラー";
      }

      const { data: raceData } = await supabase
        .from("races")
        .select("route_geometry")
        .eq("id", raceId)
        .single();

      if (raceData?.route_geometry) {
        setRouteCoords(raceData.route_geometry as [number, number][]);
      }
    }

    fetchRaceData();
  }, [raceId, supabase]);

  const saveRoute = async () => {
    setLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setErrorMsg(
        "セッションの有効期限が切れました。再度ログインしてください。",
      );
      setLoading(false);
      return;
    }

    try {
      await updateRaceRouteGeometryAction(
        routeCoords,
        raceId,
        session.access_token,
      );
      toast.success("ルートを保存しました！", {
        style: {
          background: "#d1fae5",
          color: "#065f46",
          border: "1px solid #34d399",
        },
      });
      setMode("view");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "不明なエラー");
      toast.error("ルートの保存に失敗しました", {
        style: {
          background: "red",
          color: "#065f46",
          border: "1px solid #34d399",
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (values: CreateCheckpointInput) => {
    if (!pendingCpPos) return;

    setLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setErrorMsg(
        "セッションの有効期限が切れました。再度ログインしてください。",
      );
      setLoading(false);
      return;
    }

    const extra: CreateCheckpointExtra = {
      latitude: pendingCpPos[0],
      longitude: pendingCpPos[1],
      notes: null,
    };

    try {
      const newCheckpoint = await createCheckpointAction(
        race.event_id,
        values,
        extra,
        raceId,
        session.access_token,
      );
      setCheckpoints([...checkpoints, newCheckpoint]);
      setPendingCpPos(null);
      setMode("view");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "不明なエラー");
      toast.error("エイドの保存に失敗しました", {
        style: {
          background: "red",
          color: "#065f46",
          border: "1px solid #34d399",
        },
      });
    } finally {
      setLoading(false);

      router.refresh();
      window.dispatchEvent(new CustomEvent("refresh-logistics"));
    }
  };

  const handleDeleteCheckpoint = async (checkpointId: string) => {
    let errorMessage: string | null = null;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      setErrorMsg(
        "セッションの有効期限が切れました。再度ログインしてください。",
      );
      setLoading(false);
      return;
    }

    try {
      await deleteCheckpointAction(
        race.event_id,
        checkpointId,
        session.access_token,
      );
      setCheckpoints((prev) => prev.filter((p) => p.id !== checkpointId));
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "不明なエラー";
    }

    router.refresh();
    window.dispatchEvent(new CustomEvent("refresh-logistics"));
  };

  const openCheckpointDetails = (checkpoint: Checkpoint) => {
    setSelectedCheckpoint(null);

    setTimeout(() => {
      setSelectedCheckpoint(checkpoint);
      setIsSheetOpen(true);
    }, 10);
  };

  return (
    <div className="relative w-full h-full flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode("view")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              mode === "view"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            表示モード
          </button>
          <button
            onClick={() => setMode("draw")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              mode === "draw"
                ? "bg-blue-600 text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            ルートを描画
          </button>
          <button
            onClick={() => setMode("checkpoint")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              mode === "checkpoint"
                ? "bg-emerald-600 text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            エイドを追加
          </button>
        </div>

        {mode === "draw" && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setRouteCoords([])}
              className="px-3 py-1.5 text-xs font-medium bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100"
            >
              ポイントを消去
            </button>
            <button
              onClick={saveRoute}
              disabled={loading}
              className="px-4 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm"
            >
              {loading ? "読み込み中..." : "ルートを保存"}
            </button>
          </div>
        )}
      </div>

      {mode === "draw" && (
        <p className="text-xs text-blue-600 font-medium bg-blue-50 p-2 rounded-lg border border-blue-100">
          マップをクリックして、コースのルート上にポイントを追加してください。
        </p>
      )}
      {mode === "checkpoint" && (
        <p className="text-xs text-emerald-600 font-medium bg-emerald-50 p-2 rounded-lg border border-emerald-100">
          マップ上のエイドの正確な位置をクリックしてください。
        </p>
      )}

      <div className="relative flex-1 w-full z-0">
        <MapContainer
          key={raceId}
          center={fukuokaCenter}
          zoom={13}
          scrollWheelZoom={true}
          style={{ width: "100%", height: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapEventsHandler
            mode={mode}
            onAddRoutePoint={(latlng) =>
              setRouteCoords([...routeCoords, latlng])
            }
            onAddCheckpointLocation={(latlng) => setPendingCpPos(latlng)}
          />

          {routeCoords.length > 0 && (
            <RouteAutoZoom coords={routeCoords} raceId={raceId} />
          )}

          {routeCoords.length > 0 && (
            <Polyline
              positions={routeCoords}
              pathOptions={{ color: "#3b82f6", weight: 5, opacity: 0.8 }}
            />
          )}

          {mode === "draw" &&
            routeCoords.map((pos, idx) => (
              <Marker key={idx} position={pos} icon={defaultIcon} />
            ))}

          {checkpoints.map((cp) => (
            <Marker
              key={cp.id}
              position={[cp.latitude, cp.longitude]}
              icon={defaultIcon}
            >
              <Popup>
                <div className="p-1">
                  <span className="text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded">
                    {cp.type}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">
                    {cp.name} - キロ {cp.km}
                  </h4>
                  <p className="text-xs text-slate-600"></p>
                </div>

                <button
                  onClick={() => handleDeleteCheckpoint(cp.id)}
                  className="mt-2 w-full bg-red-600 text-white text-xs py-1 px-2 rounded hover:bg-red-700 transition"
                >
                  このエイドステーションを削除
                </button>

                <button
                  onClick={() => openCheckpointDetails(cp)}
                  className="mt-2 w-full bg-blue-600 text-white text-xs py-1 px-2 rounded hover:bg-blue-700 transition"
                >
                  エイドステーションの管理
                </button>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {pendingCpPos && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-[2000] p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">
              エイドステーションを追加
            </h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  エイド名
                </label>
                <input
                  type="text"
                  required
                  placeholder="大濠公園エイド"
                  {...register("name")}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    タイプ
                  </label>
                  <select
                    {...register("type")}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="eau">Eau</option>
                    <option value="nourriture">Nourriture</option>
                    <option value="medical">Médical</option>
                    <option value="mixte">Mixte</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    キロメートル
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="例: 10.5"
                    {...register("km")}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingCpPos(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm"
                >
                  {loading ? "読み込み中..." : "エイドを保存"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CheckpointSheet
        checkpoint={selectedCheckpoint}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
      />
    </div>
  );
}
