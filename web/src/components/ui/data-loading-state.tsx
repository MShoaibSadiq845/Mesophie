'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export function DataLoadingState({
  message = 'Loading data...',
  subtitle = 'Fetching live records from database, please wait...',
  rows = 6,
  fullScreen = false,
  className,
}: {
  message?: string;
  subtitle?: string;
  rows?: number;
  fullScreen?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'relative w-full flex items-center justify-center bg-[#F5F1E8] overflow-hidden',
        fullScreen ? 'min-h-screen' : 'min-h-[380px] sm:min-h-[440px] rounded-2xl border border-[#DDD5C5]',
        className,
      )}
      role="status"
      aria-live="polite"
    >
      {/* Full-width edge-to-edge warm parchment shimmer rows */}
      <div
        className="absolute inset-0 w-full h-full flex flex-col justify-between p-4 sm:p-6 gap-3 opacity-80 blur-[1px] pointer-events-none select-none"
        aria-hidden="true"
      >
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="w-full flex-1 rounded-xl border border-[#DDD5C5]/60 bg-[#ECE6D9]/60 px-4 py-3 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 flex-1 min-w-0">
              <div className="h-9 w-9 rounded-xl mesophia-shimmer shrink-0" />
              <div className="flex-1 space-y-2 max-w-md">
                <div className="h-3.5 w-3/4 rounded-lg mesophia-shimmer" />
                <div className="h-2.5 w-1/2 rounded-lg mesophia-shimmer" />
              </div>
            </div>
            <div className="h-6 w-20 rounded-full mesophia-shimmer shrink-0 hidden sm:block" />
          </div>
        ))}
      </div>

      {/* Centered Elevated Loading Card */}
      <div className="relative z-10 mx-4 bg-[#FBF9F5]/95 backdrop-blur-sm border border-[#DDD5C5] rounded-2xl px-8 py-7 sm:px-10 sm:py-8 shadow-lg shadow-[#0F3D2E]/5 flex flex-col items-center text-center max-w-md w-full">
        <div className="relative flex items-center justify-center">
          <div className="w-14 h-14 border-4 border-[#DDD5C5] border-t-[#0F3D2E] rounded-full animate-spin motion-reduce:animate-none" />
          <div className="absolute w-3.5 h-3.5 rounded-full bg-[#C89D3C] animate-pulse motion-reduce:animate-none" />
        </div>
        <h3 className="text-lg sm:text-xl font-semibold text-[#0F3D2E] mt-4">{message}</h3>
        <p className="text-sm text-[#5C6660] mt-1.5">{subtitle}</p>
      </div>
    </div>
  );
}
