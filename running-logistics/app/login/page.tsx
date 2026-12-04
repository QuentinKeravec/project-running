"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

const authSchema = z.object({
  email: z
    .string()
    .min(1, { message: "メールアドレスを入力してください" })
    .pipe(z.email({ message: "有効なメールアドレスを入力してください" })),
  password: z
    .string()
    .min(6, { message: "パスワードは6文字以上で入力してください" }),
});

type AuthFormValues = z.infer<typeof authSchema>;

export default function LoginPage() {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onLogin = async (values: AuthFormValues) => {
    setErrorMsg(null);
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      toast.success("ログインしました");
      router.push("/");
      router.refresh();
    }
  };

  const onSignUp = async () => {
    const isValid = await trigger();
    if (!isValid) return;

    const values = getValues();
    setErrorMsg(null);
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
    });

    setLoading(false);

    if (error) {
      setErrorMsg(error.message);
    } else {
      //alert("Vérifiez votre boîte mail pour confirmer votre inscription !");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4 bg-slate-50">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            RunningLogistics
          </CardTitle>
          <CardDescription className="text-center">
            ログインしてレースとエイドを管理
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMsg && (
            <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-md mb-4">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit(onLogin)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">メールアドレス</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-sm font-medium text-destructive">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">パスワード</Label>
              <Input id="password" type="password" {...register("password")} />
              {errors.password && (
                <p className="text-sm font-medium text-destructive">
                  {errors.password.message}
                </p>
              )}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "ログイン処理中…" : "ログイン"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={onSignUp}
                className="w-full"
              >
                登録
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
