import { create } from 'zustand';
import { api } from '@/lib/api';

interface CacheEntry<T> {
  data: T;
  fetchedAt: number;
}

interface DataCacheState {
  myClasses: any[];
  dueSoonCount: number;
  sidebarFetchedAt: number;
  dashboard: CacheEntry<any> | null;
  classrooms: CacheEntry<any[]> | null;
  assignments: CacheEntry<any[]> | null;
  dueSoon: CacheEntry<any[]> | null;
  aiHints: CacheEntry<any[]> | null;

  fetchSidebarData: (role: string, force?: boolean) => Promise<void>;
  setDashboardCache: (data: any) => void;
  setClassroomsCache: (data: any[]) => void;
  setAssignmentsCache: (data: any[]) => void;
  setDueSoonCache: (data: any[]) => void;
  setAiHintsCache: (data: any[]) => void;
  invalidateAll: () => void;
}

const SIDEBAR_STALE_MS = 30_000;

export const useDataCacheStore = create<DataCacheState>((set, get) => ({
  myClasses: [],
  dueSoonCount: 0,
  sidebarFetchedAt: 0,
  dashboard: null,
  classrooms: null,
  assignments: null,
  dueSoon: null,
  aiHints: null,

  fetchSidebarData: async (role: string, force = false) => {
    const now = Date.now();
    if (!force && now - get().sidebarFetchedAt < SIDEBAR_STALE_MS) {
      return;
    }
    try {
      const reqs: Promise<any>[] = [api.get('/assignments/due-soon')];
      if (role === 'teacher' || role === 'admin') {
        reqs.push(api.get('/classes/my-classes'));
      }
      const [dueRes, clsRes] = await Promise.all(reqs);
      set({
        dueSoonCount: Array.isArray(dueRes?.data) ? dueRes.data.length : 0,
        ...(clsRes
          ? { myClasses: Array.isArray(clsRes.data) ? clsRes.data : [] }
          : {}),
        sidebarFetchedAt: Date.now(),
      });
    } catch {
      // ignore transient errors
    }
  },

  setDashboardCache: (data) => set({ dashboard: { data, fetchedAt: Date.now() } }),
  setClassroomsCache: (data) => set({ classrooms: { data, fetchedAt: Date.now() } }),
  setAssignmentsCache: (data) => set({ assignments: { data, fetchedAt: Date.now() } }),
  setDueSoonCache: (data) => set({ dueSoon: { data, fetchedAt: Date.now() } }),
  setAiHintsCache: (data) => set({ aiHints: { data, fetchedAt: Date.now() } }),
  invalidateAll: () =>
    set({
      sidebarFetchedAt: 0,
      dashboard: null,
      classrooms: null,
      assignments: null,
      dueSoon: null,
      aiHints: null,
    }),
}));
