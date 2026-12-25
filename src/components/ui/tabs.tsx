import * as T from "@radix-ui/react-tabs";

export const TabsContent = T.Content;

export function Tabs({ value, onChange, items, children }:
  { value: string; onChange: (v: string) => void; items: [string, string][]; children?: React.ReactNode }) {
  return (
    <T.Root value={value} onValueChange={onChange} className="min-w-0 space-y-3">
      <T.List className="flex max-w-full gap-1 overflow-x-auto rounded-lg border border-line bg-card p-1">
        {items.map(([v, text]) => (
          <T.Trigger key={v} value={v} className="whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium hover:bg-light data-[state=active]:bg-primary data-[state=active]:text-white">
            {text}
          </T.Trigger>
        ))}
      </T.List>
      {children}
    </T.Root>
  );
}
