import { create } from 'zustand';
import { api } from '@/lib/api';
import { useDataCacheStore } from '@/store/data-cache-store';

export interface CurrentUser {
  id: string;
  role: 'admin' | 'teacher' | 'student';
  name?: string;
  email?: string;
  address?: string;
  avatarUrl?: string;
  pseudonymId?: string;
  classroomId?: string;
  classroomName?: string;
  joinCode?: string;
  gradeLevel?: string;
}

function syncRoleCookies(role: string | null) {
  if (typeof document === 'undefined') return;
  if (role) {
    document.cookie = `mesophia_role=${encodeURIComponent(role)}; path=/; max-age=604800; SameSite=Lax`;
    document.cookie = 'mesophia_session=1; path=/; max-age=604800; SameSite=Lax';
  } else {
    document.cookie = 'mesophia_role=; path=/; max-age=0; SameSite=Lax';
    document.cookie = 'mesophia_session=; path=/; max-age=0; SameSite=Lax';
  }
}

interface AuthState {
  user: CurrentUser | null;
  loading: boolean;
  checked: boolean;
  fetchMe: () => Promise<CurrentUser | null>;
  setAuth: (user: CurrentUser, token: string) => void;
  updateUser: (partial: Partial<CurrentUser>) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  checked: false,
  fetchMe: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get('/auth/me');
      syncRoleCookies(data?.role ?? null);
      set({ user: data, loading: false, checked: true });
      return data;
    } catch {
      syncRoleCookies(null);
      set({ user: null, loading: false, checked: true });
      return null;
    }
  },
  setAuth: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mesophia_token', token);
    }
    syncRoleCookies(user.role);
    set({ user, checked: true, loading: false });
  },
  updateUser: (partial) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...partial } : state.user,
    }));
  },
  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('mesophia_token');
    }
    syncRoleCookies(null);
    useDataCacheStore.getState().invalidateAll();
    set({ user: null, checked: true });
  },
}));
