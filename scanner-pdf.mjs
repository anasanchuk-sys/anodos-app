// Assemble A4 pages from canvas-encoded RGB JPEGs without expanding the entire
// document to base64. Only fresh pixels enter the PDF, never the source EXIF.
export function makeScanPdf(pages) {
  if (!pages.length) throw new Error('No pages');
  const chunks = [], offsets = [0];
  let length = 0;
  // All PDF commands here are ASCII. The only binary streams are JPEG blobs.
  function add(chunk) {
    length += typeof chunk === 'string' ? chunk.length : chunk.size;
    chunks.push(chunk);
  }
  function object(id, value, stream) {
    offsets[id] = length;
    add(id + ' 0 obj\n<< ' + value);
    if (stream) {
      add(' /Length ' + stream.size + ' >>\nstream\n');
      add(stream);
      add('\nendstream');
    } else add(' >>');
    add('\nendobj\n');
  }
  add('%PDF-1.4\n%');
  add(new Blob([new Uint8Array([226, 227, 207, 211, 10])]));
  object(1, '/Type /Catalog /Pages 2 0 R');
  const refs = pages.map((_, n) => (3 + n * 3) + ' 0 R');
  object(2, '/Type /Pages /Count ' + pages.length + ' /Kids [' + refs.join(' ') + ']');
  pages.forEach(({width, height, jpeg}, n) => {
    if (!(jpeg instanceof Blob) || !jpeg.size || jpeg.type !== 'image/jpeg' ||
        ![width, height].every(v => Number.isSafeInteger(v) && v > 0)) throw new Error('Invalid page');
    const id = 3 + n * 3;
    const [w, h] = width > height ? [841.89, 595.28] : [595.28, 841.89];
    const scale = Math.min(w / width, h / height);
    const matrix = [width * scale, 0, 0, height * scale, (w - width * scale) / 2, (h - height * scale) / 2]
      .map(value => value.toFixed(3)).join(' ');
    object(id, `/Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Img ${id+1} 0 R >> >> /Contents ${id+2} 0 R`);
    object(id + 1, `/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, jpeg);
    object(id + 2, '', new Blob(['q\n' + matrix + ' cm\n/Img Do\nQ\n']));
  });
  const xref = length;
  add('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
  for (const offset of offsets.slice(1)) add(String(offset).padStart(10, '0') + ' 00000 n \n');
  add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, {type: 'application/pdf'});
}
