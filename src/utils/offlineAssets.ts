// Rutas a los recursos locales copiados por scripts/copy-offline-assets.mjs.
// Se resuelven como URLs absolutas porque los workers (Tesseract, pdf.js) las necesitan así.
const vendorUrl = (path: string): string =>
  typeof window === 'undefined'
    ? `/vendor/${path}`
    : new URL(`${import.meta.env.BASE_URL}vendor/${path}`, window.location.origin).href;

export const PDFJS_CMAP_URL = vendorUrl('pdfjs/cmaps/');
export const PDFJS_STANDARD_FONTS_URL = vendorUrl('pdfjs/standard_fonts/');

/** Opciones para createWorker() de tesseract.js: todo se carga desde la app, nada de CDNs. */
export const TESSERACT_OFFLINE_OPTIONS = {
  workerPath: vendorUrl('tesseract/worker.min.js'),
  corePath: vendorUrl('tesseract/core'),
  langPath: vendorUrl('tesseract/lang'),
  workerBlobURL: false,
  gzip: true,
} as const;
