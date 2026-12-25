export function getImageUrlError(value: unknown) {
  if (typeof value !== "string" || value.length > 500) {
    return "Profile image URL must be a valid https link.";
  }

  try {
    const url = new URL(value);
    if (url.protocol !== "https:") {
      return "Profile image URL must start with https://";
    }
  } catch {
    return "Profile image URL must be a valid https link.";
  }

  return null;
}
