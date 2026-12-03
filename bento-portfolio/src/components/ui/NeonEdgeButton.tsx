import type { ComponentPropsWithRef, CSSProperties } from "react";
import { Zap } from "lucide-react";

export interface NeonEdgeButtonProps extends ComponentPropsWithRef<"button"> {
  speed?: number;
  glow?: boolean;
}

export function NeonEdgeButton({
  children, speed = 1, glow = true, className, style, type = "button", ...props
}: NeonEdgeButtonProps) {
  const duration = Number.isFinite(speed) && speed > 0 ? 3 / speed : 3;
  return (
    <button
      {...props}
      type={type}
      className={["neon-edge-button", className].filter(Boolean).join(" ")}
      data-neon-glow={glow || undefined}
      style={{ ...style, "--neon-duration": `${duration}s` } as CSSProperties}
    >
      {children ?? <><Zap size={16} aria-hidden="true" /> Deploy preview</>}
    </button>
  );
}
