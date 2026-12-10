/** An unset or empty value returns the fallback; any other value is true only when it is "true". */
export default function parseBooleanWithFallback(
  value: string | undefined,
  fallback: boolean
): boolean {
  if (value === undefined || value === "") return fallback

  return value === "true"
}
