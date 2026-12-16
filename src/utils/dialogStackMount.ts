import type { DialogState } from "@/hooks/ui/useDialogManager";

/** Keep the top layer mounted while closing; drop buried closed layers from the tree. */
export function shouldMountDialogStackEntry(
  dialog: DialogState,
  index: number,
  topIndex: number,
): boolean {
  return dialog.isOpen || index === topIndex;
}