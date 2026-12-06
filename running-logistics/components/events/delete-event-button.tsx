"use client";

import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteEventAction } from "@/app/actions/events";

interface DeleteEventButtonProps {
  eventId: string;
  eventName: string;
}

export function DeleteEventButton({
  eventId,
  eventName,
}: DeleteEventButtonProps) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleConfirmDelete = async (e: React.MouseEvent) => {
    e.preventDefault();

    try {
      setIsDeleting(true);
      await deleteEventAction(eventId);
      setOpen(false);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : "不明なエラー");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="destructive"
        className="flex-1"
        disabled={isDeleting}
        onClick={() => setOpen(true)}
      >
        削除
      </Button>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>イベントを削除しますか？</AlertDialogTitle>
            <AlertDialogDescription>
              「{eventName}
              」を削除すると、関連するレースやデータも元に戻せなくなります。本当に削除しますか？
            </AlertDialogDescription>
          </AlertDialogHeader>

          {errorMsg && (
            <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md">
              {errorMsg}
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              キャンセル
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? "削除中..." : "削除する"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
