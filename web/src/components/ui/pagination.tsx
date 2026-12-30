'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export function Pagination({
  meta,
  onPageChange,
  loading = false,
}: {
  meta: PaginationMeta | null;
  onPageChange: (page: number) => void;
  loading?: boolean;
}) {
  if (!meta || meta.total === 0) return null;

  const { total, page, limit, totalPages, hasNextPage, hasPrevPage } = meta;
  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(total, page * limit);

  const getPageNumbers = (): (number | 'ellipsis')[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | 'ellipsis')[] = [1];
    if (page > 3) pages.push('ellipsis');
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#DDD5C5] bg-[#FBF9F5] px-4 py-3 text-xs text-[#5C6660] shadow-sm shadow-[#0F3D2E]/[0.03]">
      <p>
        Showing <span className="font-semibold text-[#1C2420]">{startItem}</span>–
        <span className="font-semibold text-[#1C2420]">{endItem}</span> of{' '}
        <span className="font-semibold text-[#1C2420]">{total}</span>
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasPrevPage || loading}
          onClick={() => onPageChange(page - 1)}
          className="h-8 px-2.5 text-xs"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous
        </Button>

        {getPageNumbers().map((p, idx) =>
          p === 'ellipsis' ? (
            <span key={`el-${idx}`} className="px-1.5 text-[#5C6660]">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              disabled={loading}
              onClick={() => onPageChange(p)}
              className={cn(
                'h-8 min-w-[32px] rounded-lg px-2 text-xs font-medium transition-colors focus:outline-none',
                p === page
                  ? 'bg-[#0F3D2E] text-[#FBF9F5] shadow-sm'
                  : 'border border-[#DDD5C5] bg-[#F7F4EE] text-[#1C2420] hover:bg-[#ECE6D9]',
              )}
            >
              {p}
            </button>
          ),
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasNextPage || loading}
          onClick={() => onPageChange(page + 1)}
          className="h-8 px-2.5 text-xs"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
