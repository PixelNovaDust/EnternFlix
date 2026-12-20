import type { Movie } from "@/types/movie";
import type { GlobalSearchFilterParams } from "@/types/search";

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
  titleSeedMovie?: Movie;
  zIndex?: number;
  parentDialog?: DialogType;
  discoverType?: string;
  discoverContent?: string;
  isPaginationEnabled?: boolean;
  searchFilters?: GlobalSearchFilterParams;
}

export {
  DialogProvider,
  useDialogManager,
  useDialogActions,
  useDialogIsOpen,
  useDialogRuntime,
  resetDialogRestorationGuard,
} from "@/contexts/DialogContext";
export type {
  DialogManagerValue,
  DialogActionsValue,
  DialogRuntimeState,
  DialogMovieOpenTarget,
  OpenInfoDialogOptions,
  OpenCastDialogOptions,
} from "@/contexts/DialogContext";