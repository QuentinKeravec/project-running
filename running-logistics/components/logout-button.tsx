"use client";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error("ログアウトに失敗しました", {
        description: error.message,
      });
      return;
    }

    toast.success("ログアウトしました");

    router.refresh();
    router.push("/login");
  };

  return (
    <Button
      variant="destructive"
      onClick={handleLogout}
      className="text-sm font-medium h-9 px-4 py-2"
    >
      ログアウト
    </Button>
  );
}
