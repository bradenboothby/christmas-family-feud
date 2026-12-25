import type { ComponentProps } from "react";

type Variant = "primary" | "danger" | "success" | "ghost";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-bulb-400 text-navy-950 hover:bg-bulb-300 shadow-[0_4px_0_var(--color-bulb-500)] active:translate-y-0.5 active:shadow-none",
  danger:
    "bg-cherry-600 text-cream hover:bg-cherry-500 shadow-[0_4px_0_var(--color-cherry-700)] active:translate-y-0.5 active:shadow-none",
  success:
    "bg-evergreen-600 text-cream hover:bg-evergreen-500 shadow-[0_4px_0_var(--color-evergreen-700)] active:translate-y-0.5 active:shadow-none",
  ghost: "bg-white/5 text-cream ring-1 ring-white/15 hover:bg-white/10",
};

const SIZES: Record<Size, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
  lg: "px-6 py-3 text-lg",
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bulb-300 disabled:pointer-events-none disabled:opacity-40 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  );
}
