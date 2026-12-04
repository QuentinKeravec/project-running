import Link from "next/link";
import { CreateEventDialog } from "@/components/events/create-event-dialog";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LogoutButton } from "@/components/logout-button";
import { fetchEvents } from "@/lib/api/events";
import type { Event } from "@/lib/schemas/event";
import { DeleteEventButton } from "@/components/events/delete-event-button";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  let events: Event[] = [];
  let errorMessage: string | null = null;

  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const accessToken = session?.access_token;
  if (!accessToken) {
    redirect("/login");
  }

  try {
    events = await fetchEvents(accessToken);
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "不明なエラー";
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <header className="border-b bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              RunningLogistics
            </h1>
            <p className="text-sm text-muted-foreground">
              レースとエイドステーションの管理
            </p>
          </div>

          <div className="flex items-center gap-3">
            <CreateEventDialog />
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">マイイベント</h2>
        </div>

        {errorMessage && (
          <div className="bg-destructive/15 text-destructive p-4 rounded-md mb-6">
            イベントの読み込みエラー : {errorMessage}
          </div>
        )}

        {events && events.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent className="space-y-3">
              <p className="text-muted-foreground">
                まだイベントは作成されていません。
              </p>
              <CreateEventDialog />
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events?.map((event) => {
              return (
                <Card
                  key={event.id}
                  className="hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <CardHeader>
                    <CardTitle className="text-xl">{event.name}</CardTitle>
                    <CardDescription>{event.location}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      <span>日付 : </span>
                      <span className="font-medium text-foreground">
                        {new Date(event.start_date).toLocaleDateString("ja-JP")}
                      </span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <span>登録レース数 : </span>
                      <span className="font-medium text-foreground">
                        {event.races_count}
                      </span>
                    </div>
                  </CardContent>
                  <CardFooter className="flex flex-row gap-2">
                    <Link
                      href={`/events/${event.id}`}
                      className={
                        buttonVariants({ variant: "default" }) + " flex-1"
                      }
                    >
                      ロジスティクス管理
                    </Link>
                    <DeleteEventButton
                      eventName={event.name}
                      eventId={event.id}
                    />
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
