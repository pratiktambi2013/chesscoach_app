import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "h-10 w-full rounded-xl border border-slateboard-200 bg-white px-3 text-sm text-slateboard-900 outline-none transition placeholder:text-slateboard-400 focus:border-slateboard-400 focus:ring-2 focus:ring-slateboard-100",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";