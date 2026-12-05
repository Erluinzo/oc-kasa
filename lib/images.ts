//image types accepted for the photos. No SVG: an SVG can hold a script, and it would run on our site
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

//the API takes images up to 10 MB
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

//all the images of one form together, checked by the form and its action. next.config.ts lets
//the Next server read 60 MB for the whole form: room for the other fields
export const MAX_FORM_SIZE = 50 * 1024 * 1024;

//a size for the messages: 10485760 → "10 Mo"
export function megabytes(size: number) {
  return `${size / 1024 / 1024} Mo`;
}
