import { sendApiRequest } from "@/lib/api-error";

export function publicApiFetch<T>(path: string) {
  return sendApiRequest<T>(path, null);
}
