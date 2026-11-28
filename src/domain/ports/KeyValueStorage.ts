export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  getJson<T>(key: string, fallback: T): T;
  setJson<T>(key: string, value: T): void;
}
