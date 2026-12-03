import { paint } from './artwork.mjs';

export function videoFormat() {
  if (!globalThis.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return null;
  for (const [mime, label, extension] of [
    ['video/mp4;codecs=avc1.420028', 'MP4', 'mp4'],
    ['video/mp4;codecs=avc1', 'MP4', 'mp4'],
    ['video/webm;codecs=vp8', 'WebM', 'webm']
  ]) {
    if (MediaRecorder.isTypeSupported(mime)) return { mime, label, extension };
  }
  return null;
}

export async function recordVideo(canvas, faces, settings, format, signal, progress) {
  const fps = 24;
  const count = Math.round(settings.duration * fps);
  const stream = canvas.captureStream(fps);
  const ctx = canvas.getContext('2d');
  const parts = [];
  let recorder;
  let timer;
  let complete;
  const abort = () => {
    clearTimeout(timer);
    if (recorder?.state === 'recording') recorder.stop();
  };
  try {
    recorder = new MediaRecorder(stream, { mimeType: format.mime, videoBitsPerSecond: 4_000_000 });
    complete = new Promise((resolve, reject) => {
      recorder.ondataavailable = event => { if (event.data.size) parts.push(event.data); };
      recorder.onerror = event => reject(event.error ?? new Error('Video recording failed'));
      recorder.onstop = () => resolve(new Blob(parts, { type: format.mime.split(';')[0] }));
    });
    paint(ctx, canvas.width, canvas.height, 0, faces, settings);
    recorder.start();
    const started = performance.now();
    const frame = () => {
      const time = (performance.now() - started) / 1000;
      const index = Math.floor(time * fps);
      if (index >= count) {
        recorder.stop();
        return;
      }
      paint(ctx, canvas.width, canvas.height, index / fps, faces, settings);
      progress(index / count);
      timer = setTimeout(frame, Math.max(0, ((index + 1) / fps - time) * 1000));
    };
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
    else frame();
    const blob = await complete;
    signal.throwIfAborted();
    const bytes = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    const valid = format.extension === 'mp4'
      ? String.fromCharCode(...bytes.slice(4, 8)) === 'ftyp'
      : bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
    if (!valid) throw new Error('The browser did not produce the selected format');
    return blob;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
    for (const track of stream.getTracks()) track.stop();
  }
}
