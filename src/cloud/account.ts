import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { create } from 'zustand';
import { useAlbums } from '../albums/store';
import type { Album } from '../albums/types';
import { cloud, cloudWanted } from './client';
import { planSync, toRow, type RemoteAlbum } from './sync';

/**
 * Google account and online save (MVP, EV-54, D-39, D-52 provisional). Ambrea works without an
 * account; once signed in, every album is also kept online and comes back on another device.
 * Photos never leave the device: albums reference them by fingerprint.
 */
export type SyncState = 'idle' | 'saving' | 'saved' | 'offline' | 'error';

interface AccountState {
  status: 'off' | 'loading' | 'signedIn';
  email: string | null;
  name: string | null;
  sync: SyncState;
  /** Time of the last successful exchange with the server */
  lastSync: number | null;
  start(): Promise<void>;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  syncNow(): Promise<void>;
}

const KNOWN_KEY = 'ambrea.cloud.known';
const PUSH_DELAY_MS = 1500;

function readKnown(userId: string): Set<string> {
  try {
    const all = JSON.parse(localStorage.getItem(KNOWN_KEY) ?? '{}') as Record<string, string[]>;
    return new Set(all[userId] ?? []);
  } catch {
    return new Set();
  }
}

function writeKnown(userId: string, ids: Iterable<string>): void {
  try {
    const all = JSON.parse(localStorage.getItem(KNOWN_KEY) ?? '{}') as Record<string, string[]>;
    all[userId] = [...ids];
    localStorage.setItem(KNOWN_KEY, JSON.stringify(all));
  } catch {
    // Storage refused: the next sync only sends, it never deletes
  }
}

let session: Session | null = null;
let unsubscribeAlbums: (() => void) | null = null;
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let running: Promise<void> | null = null;
let again = false;

/** The page address Google sends the person back to: the app itself, without the hash */
export const redirectUrl = (): string => `${location.origin}${location.pathname}`;

async function exchange(client: SupabaseClient, userId: string): Promise<void> {
  const { data, error } = await client
    .from('albums')
    .select('id, data, schema_version, updated_at, deleted');
  if (error) throw error;
  const remote = (data ?? []) as RemoteAlbum[];
  const albums = useAlbums.getState();
  const plan = planSync(albums.albums, remote, readKnown(userId));
  if (plan.pull.length > 0) await albums.importAlbums(plan.pull);
  for (const id of plan.removeHere) await useAlbums.getState().remove(id);
  const rows = [
    ...plan.push.map(toRow),
    ...plan.markDeleted.map((id) => {
      const row = remote.find((r) => r.id === id)!;
      return { ...row, deleted: true, updated_at: Date.now() };
    }),
  ];
  if (rows.length > 0) {
    const { error: upsertError } = await client
      .from('albums')
      .upsert(rows.map((row) => ({ ...row, user_id: userId })));
    if (upsertError) throw upsertError;
  }
  writeKnown(
    userId,
    useAlbums.getState().albums.map((a: Album) => a.id),
  );
}

export const useAccount = create<AccountState>()((set, get) => ({
  status: 'off',
  email: null,
  name: null,
  sync: 'idle',
  lastSync: null,

  async start() {
    if (!cloudWanted() || get().status !== 'off') return;
    set({ status: 'loading' });
    try {
      const client = await cloud();
      client.auth.onAuthStateChange((_event, next) => {
        session = next;
        if (next) {
          const meta = next.user.user_metadata as { full_name?: string; name?: string };
          set({
            status: 'signedIn',
            email: next.user.email ?? null,
            name: meta.full_name ?? meta.name ?? null,
          });
        } else set({ status: 'off', email: null, name: null, sync: 'idle' });
      });
      const { data } = await client.auth.getSession();
      session = data.session;
      if (!session) {
        set({ status: 'off' });
        return;
      }
      // Remove « ?code=… » left by the sign-in from the address bar
      if (new URLSearchParams(location.search).has('code'))
        history.replaceState(history.state, '', redirectUrl() + location.hash);
      await useAlbums.getState().load();
      unsubscribeAlbums?.();
      unsubscribeAlbums = useAlbums.subscribe((state, before) => {
        if (state.albums !== before.albums && session) {
          clearTimeout(pushTimer);
          pushTimer = setTimeout(() => void get().syncNow(), PUSH_DELAY_MS);
        }
      });
      await get().syncNow();
    } catch (error) {
      console.error('Ambrea: online account', error);
      set({ status: 'off', sync: 'offline' });
    }
  },

  async signIn() {
    const client = await cloud();
    await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: redirectUrl() },
    });
  },

  async signOut() {
    unsubscribeAlbums?.();
    unsubscribeAlbums = null;
    clearTimeout(pushTimer);
    const client = await cloud();
    // The albums stay in this browser: signing out never deletes anything (D-43)
    await client.auth.signOut();
    session = null;
    set({ status: 'off', email: null, name: null, sync: 'idle', lastSync: null });
  },

  async syncNow() {
    if (!session) return;
    if (running) {
      again = true;
      return running;
    }
    set({ sync: 'saving' });
    running = (async () => {
      try {
        do {
          again = false;
          await exchange(await cloud(), session!.user.id);
        } while (again);
        set({ sync: 'saved', lastSync: Date.now() });
      } catch (error) {
        console.error('Ambrea: online save', error);
        set({ sync: navigator.onLine === false ? 'offline' : 'error' });
      } finally {
        running = null;
      }
    })();
    return running;
  },
}));

// Back online: send what changed meanwhile
if (typeof window !== 'undefined')
  window.addEventListener('online', () => void useAccount.getState().syncNow());

/** Tests only */
export function resetAccountForTests(): void {
  unsubscribeAlbums?.();
  unsubscribeAlbums = null;
  session = null;
  running = null;
  useAccount.setState({ status: 'off', email: null, name: null, sync: 'idle', lastSync: null });
}
