import { drawStory } from "./art.mjs?v=11";

const mp4Types = ["video/mp4;codecs=avc1.420034", "video/mp4;codecs=avc1", "video/mp4"];
const webmTypes = ["video/webm;codecs=vp8", "video/webm"];

export function videoOptions() {
  if (!globalThis.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return [];
  return [...mp4Types, ...webmTypes].filter(type => MediaRecorder.isTypeSupported(type));
}

export function canShareMedia(media) {
  if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function") return false;
  const file = typeof media === "string" ? new File([], `academyunwrapped.${media.split("/")[1]}`, { type: media }) : media;
  return navigator.canShare({ files: [file] });
}

function createStoryCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  return canvas;
}

export async function renderInstagramStory(options) {
  const { selection: [selected], year, length, signal } = options;
  if (videoOptions().some(type => type.startsWith("video/mp4"))) {
    try {
      return await recordCards({ ...options, mp4Only: true });
    } catch (error) {
      if (signal.aborted || error.message === "exportHidden") throw error;
    }
  }
  signal.throwIfAborted();
  const canvas = createStoryCanvas();
  drawStory(canvas, selected.card, 1500, { index: selected.index, length, year });
  const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
  signal.throwIfAborted();
  if (!blob?.size) throw new Error("PNG export failed");
  return { blob, extension: "png" };
}

export async function recordCards({ selection, year, length, signal, progress, mp4Only = false }) {
  const options = videoOptions().filter(type => !mp4Only || type.startsWith("video/mp4"));
  if (!options.length) throw new Error("Tämä selain ei tue videovientiä.");
  signal.throwIfAborted();
  const canvas = createStoryCanvas();
  const stream = canvas.captureStream(30);
  let frame;
  let recorder;
  try {
    for (const mimeType of options) {
      try {
        const candidate = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 7_000_000 });
        candidate.start();
        recorder = candidate;
        break;
      } catch {
        // A browser can recognize a MIME type even if its encoder is unavailable.
      }
    }
    if (!recorder) throw new Error("Selain ei pystynyt käynnistämään videon vientiä.");
    const chunks = [];
    const result = await new Promise((resolve, reject) => {
      let total = 0;
      const timeline = selection.map(item => {
        const start = total;
        total += ["picks", "humor"].includes(item.card.style) ? 6400 : 4400;
        return { ...item, start, end: total };
      });
      const started = performance.now();

      function paint(now) {
        const elapsed = Math.max(0, now - started);
        if (elapsed >= total) {
          progress(100);
          recorder.stop();
          return;
        }
        const { card, index, start } = timeline.find(item => elapsed < item.end);
        drawStory(canvas, card, elapsed - start, { index, length, year });
        progress(Math.floor(elapsed / total * 100));
        frame = requestAnimationFrame(paint);
      }

      function finish(error) {
        if (recorder.state !== "inactive") recorder.stop();
        reject(error);
      }

      function cancel() {
        finish(signal.reason);
      }

      function requireVisiblePage() {
        if (document.hidden) finish(new Error("exportHidden"));
      }

      recorder.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data);
      };
      recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType }));
      recorder.onerror = () => finish(new Error("Videon tallennus keskeytyi. Yritä uudelleen."));
      signal.addEventListener("abort", cancel, { once: true });
      document.addEventListener("visibilitychange", requireVisiblePage);
      recorder.addEventListener("stop", () => {
        signal.removeEventListener("abort", cancel);
        document.removeEventListener("visibilitychange", requireVisiblePage);
      }, { once: true });
      paint(started);
    });
    if (!result.size) throw new Error("Selain loi tyhjän videotiedoston. Kokeile vientiä uudelleen.");
    const extension = result.type.startsWith("video/mp4") ? "mp4" : "webm";
    if (mp4Only && extension !== "mp4") throw new Error("MP4 export failed");
    return { blob: result, extension };
  } finally {
    cancelAnimationFrame(frame);
    for (const track of stream.getTracks()) track.stop();
  }
}

export function downloadMedia(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
