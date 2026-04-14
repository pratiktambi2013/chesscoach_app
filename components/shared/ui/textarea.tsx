import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "min-h-[100px] w-full rounded-xl border border-slateboard-200 bg-white px-3 py-2 text-sm text-slateboard-900 outline-none transition placeholder:text-slateboard-400 focus:border-slateboard-400 focus:ring-2 focus:ring-slateboard-100",
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";