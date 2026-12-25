"use client";
import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast, Toaster } from "sonner";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/stores/auth";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        mutationCache: new MutationCache({ onError: (error) => toast.error(error.message) }),
        defaultOptions: {
          queries: {
            staleTime: 60_000,
            retry: (count, error) => count < 2 && !(error instanceof ApiError && error.status < 500),
          },
        },
      }),
  );
  useEffect(() => {
    void useAuth.persist.rehydrate();
    // Never show one user's cached data to the next user.
    return useAuth.subscribe((state, previous) => {
      if (previous.refresh && !state.refresh) client.clear();
    });
  }, [client]);
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster richColors position="top-center" />
    </QueryClientProvider>
  );
}
