"use client";

import { useState, type ComponentProps } from "react";
import { Button } from "./Button";

interface ConfirmButtonProps extends Omit<ComponentProps<typeof Button>, "onClick"> {
  onConfirm: () => void;
  confirmLabel?: string;
}

/** A button that asks "Sure?" inline on the first click instead of opening a browser dialog. */
export function ConfirmButton({
  onConfirm,
  confirmLabel = "Sure?",
  children,
  ...props
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);

  return (
    <Button
      {...props}
      variant={armed ? "danger" : props.variant}
      onBlur={() => setArmed(false)}
      onClick={() => {
        if (armed) onConfirm();
        setArmed(!armed);
      }}
    >
      {armed ? confirmLabel : children}
    </Button>
  );
}
