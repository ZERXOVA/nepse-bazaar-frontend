"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addWatch, getWatchlist, removeWatch } from "@/lib/api/watchlist";

export function WatchButton({ symbol }: { symbol: string }) {
  const client = useQueryClient();
  const list = useQuery({ queryKey: ["watchlist"], queryFn: getWatchlist });
  const saved = !!list.data?.some((i) => i.symbol === symbol);
  const toggle = useMutation({
    mutationFn: () => (saved ? removeWatch(symbol) : addWatch(symbol)),
    onSuccess: () => {
      toast.success(saved ? `${symbol} removed from watchlist` : `${symbol} added to watchlist`);
      return client.invalidateQueries({ queryKey: ["watchlist"] });
    },
  });
  return (
    <Button size="icon" variant="ghost" disabled={!list.data || toggle.isPending} aria-pressed={saved}
      aria-label={`${saved ? "Remove" : "Add"} ${symbol} ${saved ? "from" : "to"} watchlist`} onClick={() => toggle.mutate()}>
      <Star className={saved ? "size-4 fill-primary text-primary" : "size-4 text-muted"} />
    </Button>
  );
}
