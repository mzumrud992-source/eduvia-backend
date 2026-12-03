export const MAX_PHOTO_LENGTH = 150_000;

export function isValidPhoto(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= MAX_PHOTO_LENGTH &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
  );
}