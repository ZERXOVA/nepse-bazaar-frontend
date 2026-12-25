"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { applyErrors } from "@/hooks/use-form-errors";
import { login, register, type RegisterInput } from "@/lib/api/auth";
import { useAuth } from "@/stores/auth";

const loginSchema = z.object({ username: z.string().min(1, "Enter your username"), password: z.string().min(1, "Enter your password") });
const registerSchema = loginSchema.extend({
  email: z.email("Enter a valid email"), password: z.string().min(8, "Use at least 8 characters"),
  first_name: z.string(), last_name: z.string(),
});

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";
  const router = useRouter();
  const { ready, refresh } = useAuth();
  const form = useForm<RegisterInput>({
    resolver: zodResolver(isLogin ? loginSchema : registerSchema) as never,
    defaultValues: { username: "", password: "", email: "", first_name: "", last_name: "" },
  });
  const submit = useMutation({
    mutationFn: (v: RegisterInput) => (isLogin ? login({ username: v.username, password: v.password }) : register(v)),
    onError: applyErrors(form.setError),
    onSuccess: (tokens) => useAuth.getState().setTokens(tokens),
  });
  useEffect(() => {
    if (ready && refresh) router.replace("/dashboard");
  }, [ready, refresh, router]);

  const field = (name: keyof RegisterInput, text: string, type = "text", autoComplete?: string) => (
    <Input label={text} type={type} autoComplete={autoComplete} {...form.register(name)} error={form.formState.errors[name]?.message} />
  );

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <Card className="w-full max-w-sm p-6">
        <h1 className="text-2xl font-bold text-dark">{isLogin ? "Log in" : "Create your account"}</h1>
        <p className="mb-4 mt-1 text-sm text-muted">Practise NEPSE trading with virtual money. No real money is used.</p>
        <form className="space-y-3" onSubmit={form.handleSubmit((v) => submit.mutate(v))} noValidate>
          {field("username", "Username", "text", "username")}
          {!isLogin && field("email", "Email", "email", "email")}
          {!isLogin && field("first_name", "First name (optional)", "text", "given-name")}
          {!isLogin && field("last_name", "Last name (optional)", "text", "family-name")}
          {field("password", "Password", "password", isLogin ? "current-password" : "new-password")}
          {submit.isError && <p role="alert" className="text-sm text-negative">{submit.error.message}</p>}
          <Button type="submit" className="w-full" disabled={submit.isPending || !ready}>
            {submit.isPending ? "Please wait…" : isLogin ? "Log in" : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm">
          <Link className="font-medium text-primary underline" href={isLogin ? "/register" : "/login"}>
            {isLogin ? "Create an account" : "I already have an account"}
          </Link>
        </p>
      </Card>
    </main>
  );
}
