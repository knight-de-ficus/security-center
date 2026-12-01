export function navigationUrl(
  href:
    | string
    | {
        pathname?: string | null;
        search?: string | null;
        hash?: string | null;
        query?: string | object | null;
      },
  pathname: string,
): string {
  if (typeof href === "string") return href;
  const query = new URLSearchParams();
  if (typeof href.query === "string")
    new URLSearchParams(href.query).forEach((value, key) =>
      query.append(key, value),
    );
  else if (href.query)
    for (const [key, value] of Object.entries(href.query)) {
      for (const entry of Array.isArray(value) ? value : [value])
        if (entry !== undefined && entry !== null)
          query.append(key, String(entry));
    }
  const search = href.search ?? (query.size ? `?${query}` : "");
  const hash = href.hash
    ? href.hash.startsWith("#")
      ? href.hash
      : `#${href.hash}`
    : "";
  return `${href.pathname ?? pathname}${search && !search.startsWith("?") ? "?" : ""}${search}${hash}`;
}
