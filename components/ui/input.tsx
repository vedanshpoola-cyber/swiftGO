import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-12 w-full rounded-[20px] border border-white/10 bg-white/[0.055] px-4 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent/50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };
