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
      className={`text-white transition-transform duration-200 ease-in-out hover:scale-110 rounded-full p-0.5 sm:p-1.5 md:p-2 [&>svg]:h-5 [&>svg]:w-5 sm:[&>svg]:h-7 sm:[&>svg]:w-7 md:[&>svg]:h-8 md:[&>svg]:w-8 lg:[&>svg]:h-9 lg:[&>svg]:w-9 ${
        isActive ? "scale-110 sm:scale-125" : ""
      } ${className}`}
      title={title}
    >
      {children}
    </button>
  );
}
