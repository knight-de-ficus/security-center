export class HttpError extends Error {
  readonly status: number;
  readonly body: unknown;
  constructor(status: number, body: unknown) {
    super(`HTTP ${status}`);
    this.name = "HttpError";
    this.status = status;
    this.body = body;
  }
}
/** Pass an AbortSignal to cancel stale requests. Validate unknown data with your feature's Zod schema. */
export async function requestJson(
  url: string,
  options: RequestInit = {},
): Promise<unknown> {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      ...Object.fromEntries(new Headers(options.headers)),
    },
  });
  const text = await response.text();
  let body: unknown = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    /* Error responses can be plain text. */
  }
  if (!response.ok) throw new HttpError(response.status, body);
  if (text && !response.headers.get("content-type")?.includes("json"))
    throw new Error("Expected a JSON response");
  return text ? (JSON.parse(text) as unknown) : null;
}
