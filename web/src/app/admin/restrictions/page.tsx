'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Search, ShieldCheck, ShieldAlert } from 'lucide-react';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DataLoadingState } from '@/components/ui/data-loading-state';
import { Pagination, type PaginationMeta } from '@/components/ui/pagination';
import { ErrorState } from '@/components/ui/error-state';
import { formatDateTime } from '@/lib/utils';

export default function AdminRestrictionsLogPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [unrestrictingId, setUnrestrictingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await api.get('/admin/restrictions', {
        params: {
          search: search.trim() || undefined,
          page,
          limit: 10,
        },
      });
      setLogs(res.data?.data || []);
      setMeta(res.data?.meta || null);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handleUnrestrict = async (item: any) => {
    setUnrestrictingId(item.id);
    try {
      await api.patch(`/admin/users/${item.id}/restriction`, { isRestricted: false });
      toast.success(`${item.label} unrestricted.`);
      load();
    } catch {
      toast.error('Could not unrestrict account.');
    } finally {
      setUnrestrictingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1C2420]">Restrictions Log</h1>
          <p className="text-sm text-[#5C6660] mt-0.5">
            All currently restricted teacher and student accounts across Mesophia.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6660]" />
          <Input
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search restricted accounts..."
            className="pl-9"
          />
        </div>
      </div>

      {error ? (
        <ErrorState onRetry={load} />
      ) : loading ? (
        <DataLoadingState message="Loading restrictions log..." rows={5} />
      ) : logs.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECE6D9] text-[#0F3D2E]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-[#1C2420]">No restricted accounts</p>
          <p className="text-xs text-[#5C6660] mt-1">
            All teachers and students currently have active access.
          </p>
        </Card>
      ) : (
        <>
          <Card className="hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#DDD5C5] bg-[#ECE6D9]/55 text-xs font-semibold text-[#5C6660]">
                  <tr>
                    <th className="px-4 py-3">Account</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Restricted At</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD5C5]/70">
                  {logs.map((item) => (
                    <tr key={item.id} className="hover:bg-[#F5F1E8]/60">
                      <td className="px-4 py-3.5 font-medium text-[#1C2420]">{item.label}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant="outline" className="capitalize">{item.role}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-red-700 inline-flex items-center gap-1.5">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        {item.reason}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#5C6660]">
                        {formatDateTime(item.restrictedAt)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          loading={unrestrictingId === item.id}
                          loadingText="Restoring..."
                          onClick={() => handleUnrestrict(item)}
                        >
                          Unrestrict
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-3">
            {logs.map((item) => (
              <Card key={item.id} className="p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1C2420] truncate">{item.label}</p>
                  <Badge variant="outline" className="capitalize shrink-0">{item.role}</Badge>
                </div>
                <p className="text-xs text-red-700 inline-flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                  {item.reason}
                </p>
                <div className="flex items-center justify-between border-t border-[#DDD5C5]/70 pt-2.5 text-xs text-[#5C6660]">
                  <span>{formatDateTime(item.restrictedAt)}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    loading={unrestrictingId === item.id}
                    loadingText="Restoring..."
                    onClick={() => handleUnrestrict(item)}
                  >
                    Unrestrict
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Pagination meta={meta} onPageChange={setPage} loading={loading} />
        </>
      )}
    </div>
  );
}
