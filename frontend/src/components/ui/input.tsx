import * as React from 'react';
import { cn } from './utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-10 rounded-lg border bg-slate-50 px-3 text-sm focus:outline-none',
        invalid
          ? 'border-red-300 focus:border-red-400'
          : 'border-slate-200 focus:border-indigo-400',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
