import { sendApiRequest } from "@/lib/api-error";

export function publicApiFetch<T>(path: string) {
  return sendApiRequest<T>(path, null);
}

export function publicApiPost<T>(path: string, json: unknown) {
  return sendApiRequest<T>(path, null, { method: "POST", json });
}
