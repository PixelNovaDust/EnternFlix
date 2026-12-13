import type { Movie } from "@/types/movie";

export type DialogType = "explore" | "info" | "cast" | null;

export interface DialogState {
  type: DialogType;
  isOpen: boolean;
  title: string;
  movies: Movie[];
  castName?: string;
  castId?: string;
  backdropUrl?: string;
  titleId?: string;
  zIndex?: number;
  parentDialog?: DialogType;
  discoverType?: string;
  discoverContent?: string;
  isPaginationEnabled?: boolean;
}

export {
  DialogProvider,
  useDialogManager,
  resetDialogRestorationGuard,
} from "@/contexts/DialogContext";
export type { DialogManagerValue } from "@/contexts/DialogContext";