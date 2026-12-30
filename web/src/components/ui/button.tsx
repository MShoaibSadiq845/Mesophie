import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F3D2E]/25 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F1E8] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#0F3D2E] text-[#FBF9F5] hover:bg-[#0A2A1F] shadow-sm shadow-[#0F3D2E]/10 hover:-translate-y-[1px]',
        destructive: 'bg-red-700 text-[#FBF9F5] hover:bg-red-800 shadow-sm',
        outline: 'border border-[#DDD5C5] bg-[#FBF9F5] text-[#1C2420] hover:bg-[#ECE6D9]/70 hover:border-[#C89D3C]/50',
        secondary: 'bg-[#ECE6D9] text-[#1C2420] hover:bg-[#DDD5C5]',
        ghost: 'text-[#5C6660] hover:bg-[#ECE6D9]/70 hover:text-[#0F3D2E]',
        link: 'text-[#0F3D2E] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-lg px-3 text-xs',
        lg: 'h-11 rounded-xl px-6 text-sm',
        icon: 'h-9 w-9 rounded-lg',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      loadingText,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(
          buttonVariants({ variant, size, className }),
          loading && 'opacity-70 cursor-not-allowed pointer-events-none',
        )}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {asChild ? (
          children
        ) : loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            <span>{loadingText ?? children}</span>
          </>
        ) : (
          children
        )}
      </Comp>
    );
  },
);
Button.displayName = 'Button';

export { Button as LoadingButton, Button, buttonVariants };
