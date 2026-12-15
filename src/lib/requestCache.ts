import * as React from "react";

/** Per-request dedupe when the Next.js React server build provides cache. */
export function requestCache<Args extends unknown[], Result>(
  fn: (...args: Args) => Result,
): (...args: Args) => Result {
  const reactCache = (React as { cache?: <T extends (...args: Args) => Result>(fn: T) => T }).cache;
  return typeof reactCache === "function" ? reactCache(fn) : fn;
}
