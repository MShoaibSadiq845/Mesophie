import * as React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        'flex h-10 w-full rounded-xl border border-[#D8D0C0] bg-[#F7F4EE] px-3 py-2 text-sm text-[#1C2420] placeholder:text-[#5C6660]/70 transition-colors focus-visible:outline-none focus-visible:border-[#0F3D2E] focus-visible:ring-2 focus-visible:ring-[#0F3D2E]/20 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({ className, ...props }, ref) => (
    <textarea
      className={cn(
        'flex min-h-[88px] w-full rounded-xl border border-[#D8D0C0] bg-[#F7F4EE] px-3 py-2 text-sm text-[#1C2420] placeholder:text-[#5C6660]/70 transition-colors focus-visible:outline-none focus-visible:border-[#0F3D2E] focus-visible:ring-2 focus-visible:ring-[#0F3D2E]/20 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      ref={ref}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';

export { Input, Textarea };
