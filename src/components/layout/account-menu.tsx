"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleUser } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Query } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { applyErrors } from "@/hooks/use-form-errors";
import { changePassword, getMe, logout, updateMe } from "@/lib/api/auth";
import { getWallet, setCharges } from "@/lib/api/wallet";
import { useAuth } from "@/stores/auth";
import type { User } from "@/types";

type Panel = "profile" | "preferences" | "password" | null;

export function AccountMenu() {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(null);
  const close = () => setPanel(null);
  const me = useQuery({ queryKey: ["me"], queryFn: getMe });
  const signOut = async () => {
    const { refresh, clear } = useAuth.getState();
    try {
      if (refresh) await logout(refresh);
    } catch {
      toast.warning("Signed out on this device, but the server could not be reached.");
    }
    clear();
    router.replace("/login");
  };
  const item = "cursor-pointer rounded-md px-3 py-2 text-sm outline-none data-[highlighted]:bg-light";

  return (
    <>
      <Menu.Root modal={false}>
        <Menu.Trigger asChild>
          <Button variant="ghost" aria-label="Account menu">
            <CircleUser className="size-5 text-primary" />
            <span className="hidden sm:inline">{me.data?.username}</span>
          </Button>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content align="end" className="z-30 min-w-52 rounded-lg border border-line bg-card p-1 shadow-lg">
            <Menu.Item className={item} onSelect={() => setPanel("profile")}>My profile</Menu.Item>
            <Menu.Item className={item} onSelect={() => setPanel("preferences")}>Trading preferences</Menu.Item>
            <Menu.Item className={item} onSelect={() => setPanel("password")}>Change password</Menu.Item>
            <Menu.Item className={`${item} text-negative`} onSelect={signOut}>Log out</Menu.Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
      <Dialog open={panel === "profile"} onClose={close} title="My profile">
        <Query query={me}>{(user) => <ProfileForm user={user} done={close} />}</Query>
      </Dialog>
      <Dialog open={panel === "preferences"} onClose={close} title="Trading preferences">
        <Preferences />
      </Dialog>
      <Dialog open={panel === "password"} onClose={close} title="Change password" description="Other signed-in devices will need to log in again.">
        <PasswordForm done={close} />
      </Dialog>
    </>
  );
}

const profileSchema = z.object({ first_name: z.string().max(150), last_name: z.string().max(150), email: z.email("Enter a valid email") });

function ProfileForm({ user, done }: { user: User; done: () => void }) {
  const client = useQueryClient();
  const form = useForm({ resolver: zodResolver(profileSchema), defaultValues: user });
  const save = useMutation({
    mutationFn: updateMe,
    onError: applyErrors(form.setError),
    onSuccess: (data) => { client.setQueryData(["me"], data); toast.success("Profile saved"); done(); },
  });
  const errors = form.formState.errors;
  return (
    <form className="space-y-3" onSubmit={form.handleSubmit((v) => save.mutate(v))} noValidate>
      <p className="text-sm text-muted">Username: {user.username}</p>
      <Input label="First name" {...form.register("first_name")} error={errors.first_name?.message} />
      <Input label="Last name" {...form.register("last_name")} error={errors.last_name?.message} />
      <Input label="Email" type="email" {...form.register("email")} error={errors.email?.message} />
      <Button type="submit" disabled={save.isPending}>Save profile</Button>
    </form>
  );
}

export function Preferences() {
  const client = useQueryClient();
  const wallet = useQuery({ queryKey: ["wallet"], queryFn: getWallet });
  const save = useMutation({
    mutationFn: setCharges,
    onSuccess: () => { toast.success("Preference saved"); return client.invalidateQueries(); },
  });
  return (
    <Query query={wallet} rows={1}>
      {(w) => (
        <label className="flex items-center justify-between gap-4 text-sm">
          <span>
            <b>Simulate commission and taxes</b>
            <span className="block text-muted">When on, the server adds sample fees and tax to new and edited orders. Past trades do not change.</span>
          </span>
          <Switch checked={w.simulate_charges} disabled={save.isPending} onCheckedChange={(v) => save.mutate(v)} />
        </label>
      )}
    </Query>
  );
}

const passwordSchema = z
  .object({ old_password: z.string().min(1, "Required"), new_password: z.string().min(8, "Use at least 8 characters"), confirm: z.string() })
  .refine((v) => v.new_password === v.confirm, { path: ["confirm"], message: "Passwords do not match" });

function PasswordForm({ done }: { done: () => void }) {
  const form = useForm({ resolver: zodResolver(passwordSchema), defaultValues: { old_password: "", new_password: "", confirm: "" } });
  const save = useMutation({
    mutationFn: changePassword,
    onError: applyErrors(form.setError),
    onSuccess: (tokens) => { useAuth.getState().setTokens(tokens); toast.success("Password changed"); done(); },
  });
  const errors = form.formState.errors;
  return (
    <form className="space-y-3" noValidate
      onSubmit={form.handleSubmit(({ old_password, new_password }) => save.mutate({ old_password, new_password }))}>
      <Input label="Current password" type="password" autoComplete="current-password" {...form.register("old_password")} error={errors.old_password?.message} />
      <Input label="New password" type="password" autoComplete="new-password" {...form.register("new_password")} error={errors.new_password?.message} />
      <Input label="Repeat new password" type="password" autoComplete="new-password" {...form.register("confirm")} error={errors.confirm?.message} />
      <Button type="submit" disabled={save.isPending}>Change password</Button>
    </form>
  );
}
