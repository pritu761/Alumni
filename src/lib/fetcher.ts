export async function apiFetcher<T = unknown>(url: string): Promise<T> {
  const response = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (typeof data?.error === "string") message = data.error;
    } catch {
      // Ignore parse error
    }
    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export const authenticatedFetcher = apiFetcher;
export const publicFetcher = apiFetcher;
