import {
  WATCH_CONTROL_HIT_CLASS,
  WATCH_CONTROL_ICON_CLASS,
} from "./watchControlClasses";

interface ControlButtonProps {
  onClick: () => void;
  isActive: boolean;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export default function ControlButton({
  onClick,
  isActive,
  title,
  children,
  className = "",
}: ControlButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`text-white transition-transform duration-200 ease-in-out hover:scale-110 ${WATCH_CONTROL_HIT_CLASS} ${WATCH_CONTROL_ICON_CLASS} ${
        isActive ? "scale-110 sm:scale-125" : ""
      } ${className}`}
      title={title}
    >
      {children}
    </button>
  );
}
