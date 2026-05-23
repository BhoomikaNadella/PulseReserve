import { redis } from "./redis";

export async function acquireLock(
  key: string,
  ttl: number = 10
) {
  const result = await redis.set(
    key,
    "locked",
    {
      nx: true,
      ex: ttl,
    }
  );

  return result === "OK";
}

export async function releaseLock(
  key: string
) {
  await redis.del(key);
}