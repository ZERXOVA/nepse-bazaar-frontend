import * as S from "@radix-ui/react-switch";

export function Switch(props: React.ComponentProps<typeof S.Root>) {
  return (
    <S.Root className="h-6 w-11 shrink-0 cursor-pointer rounded-full bg-muted/40 data-[state=checked]:bg-primary disabled:opacity-50" {...props}>
      <S.Thumb className="block size-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[1.4rem]" />
    </S.Root>
  );
}
