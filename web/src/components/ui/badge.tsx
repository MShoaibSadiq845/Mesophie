import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-[#0F3D2E] text-[#FBF9F5]',
        secondary: 'bg-[#ECE6D9] text-[#1C2420]',
        outline: 'border border-[#DDD5C5] text-[#5C6660] bg-[#FBF9F5]',
        gold: 'border border-[#C89D3C]/40 bg-[#C89D3C]/15 text-[#0F3D2E]',
        success: 'bg-[#0F3D2E] text-[#FBF9F5]',
        muted: 'bg-[#F7F4EE] text-[#5C6660] border border-[#DDD5C5]',
        danger: 'bg-red-50 text-red-700 border border-red-200',
      },
    },
    defaultVariants: {
      variant: 'secondary',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
