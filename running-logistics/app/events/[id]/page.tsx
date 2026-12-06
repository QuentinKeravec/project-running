import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { CreateRaceDialog } from "@/components/races/create-race-dialog";
import { ClientRaceMap } from "@/components/races/client-race-map";
import { RaceLogisticsAccordion } from "@/components/races/race-logistics-accordion";
import { getEvent } from "@/lib/api/events";
import { fetchRaces } from "@/lib/api/races";
import { type Event } from "@/lib/schemas/event";
import { type Race } from "@/lib/schemas/race";
import { getServerToken } from "@/lib/supabase/get-server-token";
import { ApiError } from "@/lib/api/client";

interface EventDetailPageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    raceId?: string;
  }>;
}

export default async function EventDetailPage({
  params,
  searchParams,
}: EventDetailPageProps) {
  const { id } = await params;
  const { raceId } = await searchParams;

  let token: string;
  try {
    token = await getServerToken();
  } catch {
    redirect("/login");
  }

  let event: Event;
  let races: Race[] = [];
  let racesError: string | null = null;

  const [eventResult, racesResult] = await Promise.allSettled([
    getEvent(id, token),
    fetchRaces(id, token),
  ]);

  if (eventResult.status === "fulfilled") {
    event = eventResult.value;
  } else {
    const err = eventResult.reason;
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  if (racesResult.status === "fulfilled") {
    races = racesResult.value;
  } else {
    racesError =
      racesResult.reason instanceof Error
        ? racesResult.reason.message
        : "不明なエラー";
  }

  const activeRaceId =
    raceId || (races && races.length > 0 ? races[0].id : null);
  const activeRace = races?.find((r) => r.id === activeRaceId);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-50">
      <header className="h-14 border-b bg-white px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            ← 戻る
          </Link>
          <h1 className="font-bold text-lg">{event.name}</h1>
          <span className="text-sm text-muted-foreground bg-slate-100 px-2.5 py-0.5 rounded-full">
            {event.location}
          </span>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row min-h-0 md:overflow-hidden">
        <aside className="w-full md:w-90 lg:w-95 max-h-[45vh] md:max-h-none border-b md:border-b-0 md:border-r bg-white flex flex-col md:shrink-0">
          <div className="p-3 sm:p-4 border-b flex items-center justify-between gap-2 sm:gap-3">
            <h2 className="font-semibold text-xs sm:text-sm text-slate-500 uppercase tracking-wider truncate">
              レース＆エイドステーション
            </h2>
            <div className="shrink-0">
              <CreateRaceDialog eventId={event.id} />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
            {racesError && (
              <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
                レースの読み込みエラー : {racesError}
              </div>
            )}

            {races && races.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6 sm:py-8">
                このイベントにはまだレースが登録されていません。
              </p>
            ) : (
              races?.map((race) => {
                const isActive = race.id === activeRaceId;

                return (
                  <RaceLogisticsAccordion
                    key={race.id}
                    race={race}
                    isActive={isActive}
                    eventId={event.id}
                  />
                );
              })
            )}
          </div>
        </aside>

        <main className="flex-1 min-h-[360px] md:min-h-0 relative bg-slate-100 flex flex-col overflow-hidden">
          {activeRace ? (
            <ClientRaceMap race={activeRace} />
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-4 space-y-2">
              <p className="text-sm font-medium text-slate-500">
                地図を表示するレースを選択してください。
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
