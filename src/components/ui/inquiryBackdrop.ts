const INQUIRY_DEPTH = 0.96;

// The open form only needs an out-of-focus impression of the current
// cover. Bake it once at CSS scale / 4 while the contact bar unfolds.
// No DOM capture, pixel readback or additional image downloads.
export function prepareInquiryBackdrop(canvas: HTMLCanvasElement, card: HTMLElement) {
  const stage = card.parentElement;
  const images = card.querySelectorAll<HTMLImageElement>('img.sg-cover-image, .sg-cover-image img');
  if (!stage || !images.length || Array.from(images).some(img => !img.naturalWidth)) return false;

  const bounds = canvas.getBoundingClientRect();
  const face = card.getBoundingClientRect();
  // A swipe may still be turning the card edge-on. Use the live scene
  // rather than caching the narrow intermediate pose.
  if (!bounds.width || !bounds.height || face.width < 1 || Math.abs(face.width - card.offsetWidth) > 1) return false;
  const out = canvas.getContext('2d', { alpha: false });
  const source = document.createElement('canvas');
  const ctx = source.getContext('2d');
  if (!out || !ctx) return false;

  // Browsers without Canvas2D filters get a softer bilinear enlargement.
  const filter = 'filter' in out;
  const scale = Math.min(filter ? 0.25 : 0.09, 512 / Math.max(bounds.width, bounds.height));
  source.width = canvas.width = Math.ceil(bounds.width * scale);
  source.height = canvas.height = Math.ceil(bounds.height * scale);
  const inset = (1 - INQUIRY_DEPTH) * 0.5;
  ctx.translate(source.width * inset, source.height * inset);
  ctx.scale(scale * INQUIRY_DEPTH, scale * INQUIRY_DEPTH);
  ctx.translate(-bounds.left, -bounds.top);
  const wings = Array.from(stage.querySelectorAll<HTMLElement>('.sg-refcard'))
    .filter(el => el !== card && el.style.visibility === 'visible')
    .sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex));
  for (const wing of wings) {
    const tex = wing.querySelector<HTMLImageElement>('.sg-refcard-tex');
    if (!tex?.naturalWidth) continue;
    const rect = tex.getBoundingClientRect();
    const right = rect.left > face.left + face.width / 2;
    ctx.save();
    ctx.translate(right ? rect.right : rect.left, rect.top);
    if (right) ctx.scale(-1, 1);
    ctx.globalAlpha = Number(wing.style.opacity);
    ctx.drawImage(tex, 0, 0, rect.width, rect.height);
    ctx.restore();
  }

  // Preserve the paper on the right, and the original artwork on the left.
  const paper = ctx.createLinearGradient(face.left, 0, face.right, 0);
  paper.addColorStop(0.2, '#fff0');
  paper.addColorStop(0.74, '#fff');
  ctx.fillStyle = paper;
  ctx.save();
  if (filter) ctx.filter = `blur(${face.height * scale * 0.046}px)`;
  ctx.fillRect(face.left, face.top, face.width, face.height);
  ctx.restore();
  for (const image of images) {
    const rect = image.getBoundingClientRect();
    const fit = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
    if (!fit) return false;
    const w = rect.width / fit, h = rect.height / fit;
    const position = parseFloat(getComputedStyle(image).objectPosition);
    const x = (image.naturalWidth - w) * (Number.isFinite(position) ? position / 100 : 0.5);
    const y = (image.naturalHeight - h) / 2;
    if (image === images[0]) {
      // Extend the edge pixels without duplicating text or the MZTA ribbon.
      const width = Math.min(rect.width, face.width * 0.58);
      const crop = w * width / rect.width;
      const left = rect.left - face.left + 1;
      ctx.drawImage(image, x, y, 1, h, face.left, rect.top, left, rect.height);
      const edge = (row: number, top: number, height: number) => {
        ctx.drawImage(image, x, row, 1, 1, face.left, top, left, height);
        ctx.drawImage(image, x, row, crop, 1, rect.left, top, width, height);
      };
      edge(y, face.top, rect.top - face.top + 1);
      edge(y + h - 1, rect.bottom - 1, face.bottom - rect.bottom + 1);
    }
    ctx.drawImage(image, x, y, w, h, rect.left, rect.top, rect.width, rect.height);
  }
  ctx.fillStyle = '#ffffff88';
  ctx.textBaseline = 'middle';
  for (const span of card.querySelectorAll<HTMLElement>('.sg-cover-caption span')) {
    const rect = span.getBoundingClientRect();
    ctx.font = getComputedStyle(span).font;
    ctx.fillText(span.innerText, rect.left, rect.top + rect.height / 2);
  }
  out.fillStyle = '#0a0a0c';
  out.fillRect(0, 0, canvas.width, canvas.height);
  out.globalAlpha = 0.37;
  if (filter) out.filter = `blur(${6 * scale}px)`;
  out.drawImage(source, 0, 0);
  return true;
}
