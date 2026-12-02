//image types accepted for the photos. No SVG: an SVG can hold a script, and it would run on our site
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

//the API takes images up to 10 MB
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

//all the images of one form together (the Next server refuses bigger forms, see next.config.ts)
export const MAX_FORM_SIZE = 50 * 1024 * 1024;
