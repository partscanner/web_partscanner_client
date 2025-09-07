// Cache en memoria con TTL
type Key = string;

interface Entry<T> {
  expires: number;
  value: T;
}

export class MemoCache<T = unknown> {
  private map = new Map<Key, Entry<T>>();
  constructor(private defaultTtlMs = 60_000) {}

  get(key: Key): T | undefined {
    const e = this.map.get(key);
    if (!e) return;
    if (Date.now() > e.expires) {
      this.map.delete(key);
      return;
    }
    return e.value;
  }

  set(key: Key, value: T, ttlMs?: number) {
    this.map.set(key, { value, expires: Date.now() + (ttlMs ?? this.defaultTtlMs) });
  }
}
