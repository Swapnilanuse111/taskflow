const DEFAULT_MESSAGE = "Something went wrong. Please try again.";

/** Collect every message string from a (possibly nested) DRF error payload. */
function flattenMessages(value) {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(flattenMessages);
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(flattenMessages);
  }
  return [];
}

/** One readable sentence describing what went wrong. */
export function getErrorMessage(error, fallback = DEFAULT_MESSAGE) {
  if (!error?.response) {
    return error?.request
      ? "Cannot reach the server. Please check that the backend is running."
      : fallback;
  }
  const { data } = error.response;
  const [first] = flattenMessages(data?.errors);
  return first || data?.message || fallback;
}

/**
 * Map DRF validation errors to {fieldName: "first message"}.
 * Errors not tied to a field arrive as `non_field_errors`.
 */
export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) return {};
  return Object.fromEntries(
    Object.entries(errors).map(([field, messages]) => [
      field,
      flattenMessages(messages)[0],
    ])
  );
}
