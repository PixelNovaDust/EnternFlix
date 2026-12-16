import type { DialogState } from "@/hooks/ui/useDialogManager";

export type DialogOpenKind = "info" | "cast";

export type InFlightDialogOpen = {
  kind: DialogOpenKind;
  id: string;
};

export function isDuplicateDialogOpen({
  kind,
  id,
  stack,
  inFlight,
}: {
  kind: DialogOpenKind;
  id: string;
  stack: DialogState[];
  inFlight: InFlightDialogOpen | null;
}): boolean {
  if (inFlight?.kind === kind && inFlight.id === id) {
    return true;
  }

  const top = stack[stack.length - 1];
  if (!top) {
    return false;
  }

  if (kind === "info" && top.type === "info" && top.titleId === id && top.isOpen) {
    return true;
  }

  if (kind === "cast" && top.type === "cast" && top.castId === id && top.isOpen) {
    return true;
  }

  return false;
}