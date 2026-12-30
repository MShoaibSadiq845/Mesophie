'use client';

import React from 'react';
import { Sparkles, ShieldCheck, Trash2, Lightbulb, Cpu, Globe } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatTimeAgo, cn } from '@/lib/utils';

export function formatAiProviderLabel(provider?: string): { label: string; isLive: boolean } {
  if (!provider) return { label: 'Local Socratic Engine', isLive: false };
  const lower = provider.toLowerCase();
  if (lower.includes('openai') || lower.includes('azure')) {
    return { label: 'OpenAI (Live EU AI)', isLive: true };
  }
  return { label: 'Local Socratic Engine', isLive: false };
}

export interface AiHintCardProps {
  hint: any;
  isNew?: boolean;
  onDelete?: (hint: any) => void;
  showSessionTitle?: boolean;
}

export function AiHintCard({ hint, isNew = false, onDelete, showSessionTitle = false }: AiHintCardProps) {
  const response = hint?.aiHintResponse || {};
  const providerInfo = formatAiProviderLabel(hint?.provider);
  const questions: string[] = Array.isArray(response.guidingQuestions) ? response.guidingQuestions : [];

  return (
    <div
      className={cn(
        'rounded-2xl border bg-[#FBF9F5] p-4 sm:p-5 space-y-3.5 shadow-sm shadow-[#0F3D2E]/[0.04] transition-all duration-500',
        isNew
          ? 'border-[#C89D3C] ring-2 ring-[#C89D3C]/35'
          : 'border-[#DDD5C5] hover:border-[#C89D3C]/60',
      )}
    >
      {/* Header Badges */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="gold" className="gap-1 font-semibold">
            <Sparkles className="h-3 w-3 text-[#C89D3C]" />
            {response.focusArea || 'Socratic Hint'}
          </Badge>
          {hint?.interventionType && (
            <Badge variant="outline" className="text-[10px] capitalize">
              {String(hint.interventionType).replace(/_/g, ' ')}
            </Badge>
          )}
          {hint?.piiRedactionsCount > 0 && (
            <Badge variant="secondary" className="gap-1 text-[10px]">
              <ShieldCheck className="h-3 w-3 text-[#0F3D2E]" />
              {hint.piiRedactionsCount} PII scrubbed
            </Badge>
          )}
        </div>

        {onDelete && (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0"
            onClick={() => onDelete(hint)}
            title="Delete hint"
          >
            <Trash2 className="h-3.5 w-3.5 text-[#5C6660] hover:text-red-700" />
          </Button>
        )}
      </div>

      {/* Encouragement */}
      {response.encouragement && (
        <p className="text-xs sm:text-sm italic text-[#0F3D2E] leading-relaxed">
          &ldquo;{response.encouragement}&rdquo;
        </p>
      )}

      {/* Guiding Questions */}
      {questions.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6660]">
            Guiding Questions
          </p>
          <ul className="list-disc pl-4 space-y-1.5 text-xs sm:text-sm text-[#1C2420]">
            {questions.map((q, idx) => (
              <li key={idx} className="leading-relaxed">
                {q}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Structural Hint Callout */}
      {response.structuralHint && (
        <div className="rounded-xl border border-[#C89D3C]/35 bg-[#F5F1E8] px-3.5 py-2.5 flex items-start gap-2.5">
          <Lightbulb className="h-4 w-4 text-[#C89D3C] shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed text-[#1C2420]">
            <strong className="font-semibold text-[#0F3D2E]">Structural Hint: </strong>
            {response.structuralHint}
          </p>
        </div>
      )}

      {/* Footer: Provider Source & Timestamp */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#DDD5C5]/70 text-[11px] text-[#5C6660]">
        <span className="inline-flex items-center gap-1.5 font-medium">
          {providerInfo.isLive ? (
            <Globe className="h-3 w-3 text-[#0F3D2E]" />
          ) : (
            <Cpu className="h-3 w-3 text-[#C89D3C]" />
          )}
          Source: <span className="text-[#1C2420]">{providerInfo.label}</span>
        </span>
        <span>
          {showSessionTitle && (hint?.sessionId?.assignmentId?.title || 'Essay Draft') + ' · '}
          {formatTimeAgo(hint?.createdAt)}
        </span>
      </div>
    </div>
  );
}
