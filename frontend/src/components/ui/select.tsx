import * as React from "react";
import { cn } from "./utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, invalid, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        "h-10 min-w-[140px] rounded-lg border bg-white px-3 text-sm shadow-sm focus:outline-none",
        invalid
          ? "border-red-300 focus:border-red-400"
          : "border-slate-200 focus:border-indigo-400",
        className
      )}
      {...props}
    />
  )
);
Select.displayName = "Select";
