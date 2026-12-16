import { Fragment } from "react";

interface SubtitleDisplayProps {
  subtitle: string;
}

export default function SubtitleDisplay({ subtitle }: SubtitleDisplayProps) {
  if (!subtitle) return null;

  const lines = subtitle.split("\n");

  return (
    <div className="pointer-events-none absolute bottom-14 left-0 right-0 z-20 flex justify-center px-2 sm:bottom-20 sm:px-4 md:bottom-24">
      <div className="max-w-[min(100%,56rem)] rounded bg-black/80 px-2 py-1 text-center text-sm font-medium text-white sm:px-4 sm:py-2 sm:text-base md:text-lg lg:text-xl [text-shadow:2px_2px_4px_rgba(0,0,0,0.9)]">
        {lines.map((line, index) => (
          <Fragment key={index}>
            {index > 0 && <br />}
            {line}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
