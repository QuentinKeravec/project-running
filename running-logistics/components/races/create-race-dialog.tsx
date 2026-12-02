"use client";

import { createRaceSchema, CreateRaceInput } from "@/lib/schemas/race";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createRaceAction } from "@/app/actions/races";

interface CreateRaceDialogProps {
  eventId: string;
}

export function CreateRaceDialog({ eventId }: CreateRaceDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const router = useRouter();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createRaceSchema),
    defaultValues: {
      name: "",
      type: "",
      distance_km: 0,
      start_time: "",
      max_participants: null,
    },
  });

  const onSubmit = async (values: CreateRaceInput) => {
    setIsLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session || !session.user) {
      setErrorMsg(
        "セッションの有効期限が切れました。再度ログインしてください。",
      );
      setIsLoading(false);
      return;
    }

    try {
      await createRaceAction(eventId, values, session.access_token);
      reset();
      setOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "不明なエラー");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-8 px-4 py-2 mt-1">
        + レースを作成
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>新規レース</DialogTitle>
          <DialogDescription>
            新しいレースを追加します(例: 10km) 。
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          {errorMsg && (
            <div className="p-3 text-sm bg-destructive/10 text-destructive rounded-md">
              {errorMsg}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">レース名</Label>
            <Input
              id="name"
              placeholder="福岡セミマラソン"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">種別</Label>
            <Input id="type" placeholder="マラソン" {...register("type")} />
            {errors.type && (
              <p className="text-xs text-destructive">{errors.type.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="distance_km">距離 (km)</Label>
              <Input
                id="distance_km"
                type="number"
                step="0.1"
                placeholder="21.5"
                {...register("distance_km")}
              />
              {errors.distance_km && (
                <p className="text-xs text-destructive">
                  {errors.distance_km.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_participants">最大参加者数（任意）</Label>
              <Input
                id="max_participants"
                type="number"
                placeholder="Ex: 500"
                {...register("max_participants")}
              />
              {errors.max_participants && (
                <p className="text-xs text-destructive">
                  {errors.max_participants.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="start_time">出発日時</Label>
            <Input
              id="start_time"
              type="datetime-local"
              {...register("start_time")}
            />
            {errors.start_time && (
              <p className="text-xs text-destructive">
                {errors.start_time.message}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              キャンセル
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "作成中..." : "コースを作成"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
