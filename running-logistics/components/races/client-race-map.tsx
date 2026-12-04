"use client";

import dynamic from "next/dynamic";

const RaceMap = dynamic(
  () => import("@/components/races/race-map").then((mod) => mod.RaceMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full bg-slate-100 rounded-xl flex items-center justify-center border border-slate-200">
        <p className="text-sm text-slate-500">
          福岡のLeaflet地図を読み込み中...
        </p>
      </div>
    ),
  },
);

interface ClientRaceMapProps {
  race: {
    id: string;
    event_id: string;
    name: string;
    distance_km: number;
    type: string;
  };
}

export function ClientRaceMap({ race }: ClientRaceMapProps) {
  return <RaceMap race={race} />;
}
