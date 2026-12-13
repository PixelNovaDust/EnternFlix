"use client";

import { forwardRef } from "react";
import { isHlsMediaPath } from "@/utils/videoHelpers";
import PreviewProgressiveVideo from "@/components/UI/PreviewProgressiveVideo";
import PreviewHlsVideo from "@/components/UI/PreviewHlsVideo";
import type { PreviewVideoProps } from "./previewVideoTypes";

export type { PreviewVideoProps } from "./previewVideoTypes";

const PreviewVideo = forwardRef<HTMLVideoElement, PreviewVideoProps>(
  function PreviewVideo(props, ref) {
    if (isHlsMediaPath(props.src)) {
      return <PreviewHlsVideo {...props} ref={ref} />;
    }
    return <PreviewProgressiveVideo {...props} ref={ref} />;
  },
);

export default PreviewVideo;

/** @deprecated Use `PreviewVideo` — kept for existing import paths. */
export type PreviewHlsVideoProps = PreviewVideoProps;