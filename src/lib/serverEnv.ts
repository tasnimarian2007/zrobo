export async function getServerEnv(key: string): Promise<string> {
  try {
    process.loadEnvFile?.();
  } catch {
    // ignore in Workers runtime
  }

  if (typeof process !== "undefined" && process.env?.[key]) {
    return process.env[key] as string;
  }

  try {
    const cfWorkersModule = "cloudflare:workers";
    const cf = (await import(/* @vite-ignore */ cfWorkersModule)) as {
      env?: Record<string, unknown>;
    };
    const val = cf?.env?.[key];
    if (typeof val === "string" && val) {
      return val;
    }
  } catch {
    // not running inside Cloudflare Workers
  }

  return "";
}
