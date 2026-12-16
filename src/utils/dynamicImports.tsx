"use client";

import dynamic from "next/dynamic";
import BannerHeroSkeleton from "@/components/Banner/BannerHeroSkeleton";

const nullFallback = () => null;

export const DynamicNavbar = dynamic(
  () => import("@/components/Navbar/Navbar"),
  { loading: nullFallback, ssr: true },
);

export const DynamicFooter = dynamic(
  () => import("@/components/Footer/Footer"),
  { loading: nullFallback, ssr: true },
);

export const DynamicBanner = dynamic(
  () => import("@/components/Banner/Banner"),
  { loading: () => <BannerHeroSkeleton />, ssr: true },
);

export const DynamicHome = dynamic(() => import("@/components/Home/Home"), {
  loading: nullFallback,
  ssr: true,
});

export const DynamicMovieList = dynamic(
  () => import("@/components/MovieList/MovieList"),
  { loading: nullFallback, ssr: true },
);

export const DynamicMovieCard = dynamic(
  () => import("@/components/MovieCard/MovieCard"),
  { loading: nullFallback, ssr: true },
);

export const DynamicMovieListRow = dynamic(
  () => import("@/components/MovieList/MovieListRow"),
  { loading: nullFallback, ssr: true },
);

export const DynamicIcon = dynamic(() => import("@/components/Icon/Icon"), {
  loading: nullFallback,
  ssr: true,
});

export const DynamicCircularButton = dynamic(
  () => import("@/components/UI/CircularButton"),
  { loading: nullFallback, ssr: false },
);

export const DynamicDialogHeader = dynamic(
  () => import("@/components/UI/DialogHeader"),
  { loading: nullFallback, ssr: false },
);

export const DynamicDialogRenderer = dynamic(
  () => import("@/components/Dialogs/DialogRenderer"),
  { loading: nullFallback, ssr: false },
);

export const DynamicBannerContent = dynamic(
  () => import("@/components/Banner/BannerContent"),
  { loading: nullFallback, ssr: true },
);

export const DynamicMovieCardHoverOverlay = dynamic(
  () => import("@/components/MovieCard/MovieCardHoverOverlay"),
  { loading: nullFallback, ssr: false },
);

export const DynamicMovieCardActionButtons = dynamic(
  () => import("@/components/MovieCard/MovieCardActionButtons"),
  { loading: nullFallback, ssr: false },
);

export const DynamicMovieCardMetadata = dynamic(
  () => import("@/components/MovieCard/MovieCardMetadata"),
  { loading: nullFallback, ssr: false },
);

export const DynamicScrollButton = dynamic(
  () => import("@/components/MovieList/ScrollButton"),
  { loading: nullFallback, ssr: false },
);

export const DynamicMovieListHeader = dynamic(
  () => import("@/components/MovieList/MovieListHeader"),
  { loading: nullFallback, ssr: true },
);