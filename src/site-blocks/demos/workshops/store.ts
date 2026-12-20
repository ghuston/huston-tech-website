// The one place the gift certificates made in this tab live, so the certificate bought under "Gift certificates" works in
// the booking's review step. A module-level store read through useSyncExternalStore: nothing is saved, nothing is stored in
// the browser, and a reload starts empty (docs/demos.md: no storage in a demo).

export type Certificate = { code: string; amount: number; remaining: number };
export type Shelf = { certificates: readonly Certificate[]; suggested: string | null; nonce: number };

const EMPTY: Shelf = { certificates: [], suggested: null, nonce: 0 };
let shelf: Shelf = EMPTY;
const listeners = new Set<() => void>();

function set(next: Shelf) {
  shelf = next;
  for (const listener of listeners) listener();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const getShelf = (): Shelf => shelf;
export const getServerShelf = (): Shelf => EMPTY;

/** Records a certificate made in this tab. */
export function addCertificate(code: string, amount: number) {
  set({ ...shelf, certificates: [...shelf.certificates, { code, amount, remaining: amount }] });
}

/** Takes `used` dollars off a certificate once a booking is confirmed. */
export function spend(code: string, used: number) {
  const certificates = shelf.certificates.map((c) => (c.code === code ? { ...c, remaining: Math.max(0, c.remaining - used) } : c));
  const usedUp = certificates.some((c) => c.code === code && c.remaining === 0);
  set({ ...shelf, certificates, suggested: usedUp && shelf.suggested === code ? null : shelf.suggested });
}

/** The booking's review step offers this code first ("Use it in the booking above"). */
export function suggest(code: string | null) {
  set({ ...shelf, suggested: code, nonce: shelf.nonce + 1 });
}
