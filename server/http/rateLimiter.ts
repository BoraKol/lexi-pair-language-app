interface Bucket {
  timestamps: number[];
}

export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly maxTrackedKeys = 5_000;

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number
  ) {}

  consume(key: string, nowMs: number = Date.now()): { allowed: boolean; retryAfterSec: number } {
    const cutoff = nowMs - this.windowMs;
    const existing = this.buckets.get(key);
    const active = existing ? existing.timestamps.filter((t) => t > cutoff) : [];

    if (active.length >= this.maxRequests) {
      const oldest = active[0] ?? nowMs;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - nowMs) / 1000));
      this.buckets.set(key, { timestamps: active });
      return { allowed: false, retryAfterSec };
    }

    active.push(nowMs);
    this.buckets.set(key, { timestamps: active });

    if (this.buckets.size > this.maxTrackedKeys) {
      this.prune(cutoff);
    }

    return { allowed: true, retryAfterSec: 0 };
  }

  private prune(cutoff: number): void {
    for (const [key, bucket] of this.buckets) {
      if (bucket.timestamps.length === 0 || bucket.timestamps[bucket.timestamps.length - 1] <= cutoff) {
        this.buckets.delete(key);
      }
    }
  }
}
