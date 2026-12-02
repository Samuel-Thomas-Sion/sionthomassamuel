import { createLogoSvg, type ConceptId, type LogoFinish, type LogoLayout } from '@/data/branding';

function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function downloadLogo(concept: ConceptId, layout: LogoLayout, finish: LogoFinish, light: boolean, png = false) {
  const svg = createLogoSvg(concept, layout, finish, light);
  const name = `sion-logo-${concept.toLowerCase()}-${layout}-${finish}`;
  if (!png) { saveBlob(new Blob([svg], { type: 'image/svg+xml' }), `${name}.svg`); return; }
  const source = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth * 3;
    canvas.height = image.naturalHeight * 3;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image export is unavailable in this browser.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error('Image export failed.')), 'image/png'));
    saveBlob(blob, `${name}.png`);
  } finally { URL.revokeObjectURL(source); }
}
