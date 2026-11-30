// Copia en public/vendor los recursos que antes se descargaban de CDNs,
// para que la app (web y escritorio) funcione 100% sin conexión.
// Se ejecuta automáticamente antes de `npm run dev` y `npm run build`.
import { cpSync, mkdirSync, rmSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = join(root, 'node_modules');
const out = join(root, 'public', 'vendor');

// Idiomas OCR que ofrece la interfaz (OcrTool / PdfToWordTool)
const OCR_LANGS = ['spa', 'eng', 'fra', 'deu', 'ita', 'por', 'cat', 'glg', 'eus'];

rmSync(out, { recursive: true, force: true });

// 1. Tesseract: worker + núcleo WebAssembly (solo variantes LSTM, que es el modo que usa la app)
const tessOut = join(out, 'tesseract');
mkdirSync(join(tessOut, 'core'), { recursive: true });
cpSync(join(nm, 'tesseract.js', 'dist', 'worker.min.js'), join(tessOut, 'worker.min.js'));
const coreDir = join(nm, 'tesseract.js-core');
for (const f of readdirSync(coreDir)) {
  if (/^tesseract-core.*lstm\.wasm\.js$/.test(f)) cpSync(join(coreDir, f), join(tessOut, 'core', f));
}

// 2. Modelos de idioma (4.0.0_best_int es lo que tesseract.js usa por defecto en modo LSTM)
mkdirSync(join(tessOut, 'lang'), { recursive: true });
for (const lang of OCR_LANGS) {
  const src = join(nm, '@tesseract.js-data', lang, '4.0.0_best_int', `${lang}.traineddata.gz`);
  if (!existsSync(src)) throw new Error(`Falta el modelo OCR "${lang}". Ejecuta: npm install`);
  cpSync(src, join(tessOut, 'lang', `${lang}.traineddata.gz`));
}

// 3. pdf.js: mapas de caracteres (PDF con fuentes CJK/CID) y fuentes estándar
cpSync(join(nm, 'pdfjs-dist', 'cmaps'), join(out, 'pdfjs', 'cmaps'), { recursive: true });
cpSync(join(nm, 'pdfjs-dist', 'standard_fonts'), join(out, 'pdfjs', 'standard_fonts'), { recursive: true });

console.log(`Recursos offline copiados en public/vendor (${OCR_LANGS.length} idiomas OCR).`);
