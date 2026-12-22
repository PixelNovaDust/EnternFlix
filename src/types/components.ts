import { ReactNode, ButtonHTMLAttributes } from "react";
import type { Movie, PersonListItem } from "./movie";
import {
  type DialogMovieOpenTarget,
  DialogState,
} from "@/hooks/ui/useDialogManager";
import type { LegalDocumentId } from "@/constants/legalContent";

export interface MovieCardProps {
  data: Movie;
  isFirst?: boolean;
  isLast?: boolean;
  onMovieClick?: (movie: Movie) => void;
  index?: number;
  viewportPosition?: "left" | "right" | "center";
}

export interface MovieListProps {
  hookName: string;
  title: string;
}

export interface BannerProps {
  category?: string;
  variant?: "home" | "category";
}

export interface PageLayoutProps {
  children: ReactNode;
  showBanner?: boolean;
  isContentReady?: boolean;
  reserveTopPaddingWhenNoBanner?: boolean;
  gridContent?: ReactNode;
}

export interface CategoryGridProps {
  category: string;
}

export interface IconProps {
  name: string;
  size?: number | string;
  className?: string;
  color?: string;
  onClick?: () => void;
  "aria-label"?: string;
}

export interface WatchPageContentProps {
  contentId: string;
  contentType: "movie" | "tv" | "scene";
  seasonId?: string | null;
  episodeId?: string | null;
}

export interface MoviesPageContentProps {
  category?: string;
}

export interface CastInfoProps {
  castId: string;
  castName: string;
  movies: Movie[];
  onMovieClick: (target: DialogMovieOpenTarget) => void;
}

export interface NetflixButtonProps {
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

export interface IconButtonVariant {
  icon: ReactNode;
  onClick?: () => void;
  ariaLabel: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "danger" | "secondary" | "outline" | "auth";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  className?: string;
}

export interface MovieCardHoverOverlayProps {
  backdropUrl: string | null;
  positionClass: string;
  hoverAnchor?: "left" | "right" | "center";
  hoverNudgeX?: number;
  viewportPosition?: "left" | "right" | "center";
  /** When true (card hovered, md+), preview media may load. */
  previewActive?: boolean;
  isPreviewOpen?: boolean;
  data: Movie;
  navigateToTitle: () => void;
  handleKeyPress: (event: React.KeyboardEvent, action: () => void) => void;
  children: ReactNode;
}

export interface MovieCardActionButtonsProps {
  contentId: string;
  title: string;
  contentType?: import("@/constants/contentTypes").SbpContentType;
  onAddClick: () => void;
  onLikeClick: () => void;
  onInfoClick: () => void;
  handleKeyPress: (event: React.KeyboardEvent, action: () => void) => void;
}

export interface MovieCardMetadataProps {
  truncatedTitle: string;
  releaseYear: string;
  contentType: string;
  duration: string;
  genres: string;
  data?: Movie;
}

export interface BannerVideoProps {
  sampleVideoUrl: string;
  isMuted: boolean;
  showVideo: boolean;
  videoEnded: boolean;
  shouldPauseBanner: boolean;
  onVideoEnded: () => void;
  onVideoLoaded?: () => void;
}

export interface BannerControlsProps {
  showVideo: boolean;
  videoEnded: boolean;
  isMuted: boolean;
  contentRating: string;
  onToggleMute: () => void;
  onReloadVideo: () => void;
}

export interface BannerContentProps {
  title: string;
  description: string;
  movieId?: number | string;
  contentType?: import("@/constants/contentTypes").SbpContentType;
  contentRating?: string;
  onMoreInfoClick?: () => void;
  showDescription?: boolean;
  showActions?: boolean;
  placement?: "home" | "category";
}

export interface ExploreDialogProps {
  isOpen: boolean;
  title: string;
  movies: Movie[];
  onClose: () => void;
  showBackButton?: boolean;
  onMovieClick: (target: DialogMovieOpenTarget) => void;
  onPersonClick?: (
    personId: string,
    personName: string,
    profileUrl?: string,
  ) => void;
  zIndex?: number;
  backdropUrl?: string;
  isCastDialog?: boolean;
  discoverType?: string;
  discoverContent?: string;
  isPaginationEnabled?: boolean;
  searchFilters?: import("@/types/search").GlobalSearchFilterParams;
}

export interface MovieListHeaderProps {
  title: string;
  showExploreButton: boolean;
  onExploreClick: () => void;
  onTitleHover?: {
    onEnter: () => void;
    onLeave: () => void;
  };
}

export interface ScrollButtonProps {
  direction: "left" | "right";
  onClick: () => void;
  show: boolean;
}

export interface MovieListRowProps {
  movies: Movie[];
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onMovieClick?: (movie: Movie) => void;
  onRowCardHoverChange?: (hovering: boolean) => void;
}

export interface ToggleProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  name?: string;
  ariaLabel?: string;
}

export interface MobileMenuProps {
  visible: boolean;
  items: readonly { path: string; label: string }[];
}

export interface SearchHeroProps {
  movie: Movie | null;
  searchQuery: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export interface SearchResultsProps {
  debouncedQuery: string;
  searchRes: Movie[];
  peopleRes: PersonListItem[];
  contentCount?: number;
  peopleCount?: number;
  selectedMode?: "content" | "people";
  hasNextPage: boolean;
  loadMoreRef: React.RefObject<HTMLDivElement | null>;
  isLoading?: boolean;
}

export interface MovieListItem {
  title: string;
  hookName: string;
}

export interface CategoryPageContentProps {
  title: string;
  description: string;
  category: string;
  movieLists: MovieListItem[];
}

export interface ViewModeToggleProps {
  viewMode: import("./common").ViewMode;
  selectedSort: string;
  showSortDropdown: boolean;
  onViewModeChange: (mode: import("./common").ViewMode) => void;
  onToggleSortDropdown: () => void;
  onSortClick: (option: string) => void;
  sortOptions: string[];
}

export interface PageTitleProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export interface BackButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export interface PageHeaderProps {
  logoSrc: string;
  logoAlt: string;
  logoWidth: number;
  logoHeight: number;
}

export type FooterLink =
  | {
      label: string;
      href: string;
      isEmail?: boolean;
      openInNewTab?: boolean;
    }
  | { label: string; legalId: LegalDocumentId };

export interface FooterLinkGroupProps {
  title: string;
  links: FooterLink[];
}

export interface LazyMovieListProps {
  title: string;
  hookName: string;
}

export interface CircularButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "ghost" | "muted";
  icon: ReactNode;
  "aria-label": string;
}

export interface ImageCardProps {
  imageUrl?: string;
  alt: string;
  name: string;
  shape?: "square" | "circular";
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  onEdit?: () => void;
  className?: string;
}

export interface CardProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

export interface TitleDialogProps {
  isOpen: boolean;
  titleId: string;
  onClose: () => void;
  onBack?: () => void;
  onMovieChange?: (movieId: string) => void;
  onOpenCastDialog?: (
    castId: string,
    castName: string,
    backdropUrl?: string,
    zIndex?: number,
  ) => void;
}

export interface SettingRowProps {
  label: string;
  description?: string;
  action?: ReactNode;
  hasBorder?: boolean;
  className?: string;
}

export interface MovieGridProps {
  movies: Movie[];
  onMovieClick: (movie: Movie) => void;
  columns?: number;
  disableHover?: boolean;
  disableAnimation?: boolean;
  fullWidth?: boolean;
  eagerLoadCount?: number;
  onCardHover?: () => void;
  isLoading?: boolean;
  /** Window- or element-scrolled row virtualization for long lists. */
  virtualize?: boolean;
  scrollElementRef?: React.RefObject<HTMLElement | null>;
  /** Full Tailwind grid row classes (columns + gaps). Defaults to standard discover spacing. */
  gridClassName?: string;
  /** Loading placeholder count (default 10). */
  loadingSkeletonCount?: number;
}

export interface DialogRendererProps {
  dialogStack: DialogState[];
  hasBackNavigation: boolean;
  onClose: () => void;
  onBack: () => void;
  onMovieClick: (target: DialogMovieOpenTarget) => void;
  onInfoDialogOpen?: (movieId: number | string) => void;
  onOpenCastDialog?: (
    castId: string,
    castName: string,
    backdropUrl?: string,
    zIndex?: number,
  ) => void;
}

export interface FavoritesBannerProps {
  movie: Movie | null;
}

export interface ShowMoreButtonProps {
  showAll: boolean;
  onClick: () => void;
}

export interface EpisodeItemProps {
  episode: import("./title").DialogEpisode;
  hasBorder: boolean;
  contentId?: string;
}

export interface CastDialogProps {
  isOpen: boolean;
  castId: string;
  castName: string;
  onClose: () => void;
  onBack?: () => void;
  backdropUrl?: string;
  zIndex?: number;
}

export interface InfoDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  children: BaseDialogProps["children"];
  zIndex?: number;
  ariaLabel?: string;
}

export interface BaseDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onBack?: () => void;
  children:
    | ReactNode
    | ((props: {
        handleClose: () => void;
        handleBack: () => void;
      }) => ReactNode);
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  zIndex?: number;
  className?: string;
  overlayClassName?: string;
  contentAlignment?: "start" | "center";

  ariaLabel?: string;

  ariaLabelledBy?: string;
}

export interface DialogHeaderProps {
  title: string;
  onClose: () => void;
  onBack?: () => void;
  showBackButton?: boolean;
  backdropUrl?: string;
  variant?: "default" | "cast" | "info";
  subtitle?: string;
  isLoading?: boolean;
  verified?: boolean;
  gender?: string;
  roles?: string[];
}

export interface CastDialogHeaderProps {
  title: string;
  onClose: () => void;
  onBack?: () => void;
  showBackButton?: boolean;
  backdropUrl: string;
  isLoading?: boolean;
  verified?: boolean;
  gender?: string;
  roles?: string[];
}

export interface SimpleDialogHeaderProps {
  title: string;
  onClose: () => void;
}

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

export interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export type IconName =
  | keyof typeof import("@/constants/iconMap").iconMap
  | keyof typeof import("@/constants/customIcons").customIcons;
