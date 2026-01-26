"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<React.ComponentProps<"input">, "type"> {
  label?: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, id, ...props }, ref) => {
    return (
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="relative flex items-center cursor-pointer">
          <input
            type="checkbox"
            id={id}
            ref={ref}
            className="peer sr-only"
            {...props}
          />
          <div
            className={cn(
              // Base styles
              "h-5 w-5 rounded border-2 transition-all duration-200 ease-in-out",
              "flex items-center justify-center",
              // Unchecked state
              "border-gray-300 bg-white dark:border-gray-600 dark:bg-gray-800",
              "hover:border-[#00E5FF] hover:scale-110 hover:shadow-md",
              // Checked state
              "peer-checked:bg-[#00E5FF] peer-checked:border-[#00E5FF]",
              "peer-checked:shadow-sm",
              // Focus state
              "peer-focus-visible:ring-2 peer-focus-visible:ring-[#00E5FF] peer-focus-visible:ring-offset-2",
              // Disabled state
              "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
              className
            )}
          >
            <Check
              className={cn(
                "h-3.5 w-3.5 text-white transition-all duration-200 ease-in-out",
                "opacity-0 scale-0 peer-checked:opacity-100 peer-checked:scale-100"
              )}
              strokeWidth={3}
            />
          </div>
        </label>
        {label && (
          <label
            htmlFor={id}
            className={cn(
              "text-sm text-gray-700 dark:text-gray-300 cursor-pointer select-none",
              "transition-colors duration-200 ease-in-out",
              "hover:text-[#00E5FF]",
              "peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
            )}
          >
            {label}
          </label>
        )}
      </div>
    );
  }
);

Checkbox.displayName = "Checkbox";

export { Checkbox };
