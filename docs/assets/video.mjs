import { drawStory } from "./art.mjs?v=6";

const mp4Types = ["video/mp4;codecs=avc1.420034", "video/mp4;codecs=avc1", "video/mp4"];
const webmTypes = ["video/webm;codecs=vp8", "video/webm"];

export function videoOptions() {
  if (!globalThis.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return [];
  return [...mp4Types, ...webmTypes].filter(type => MediaRecorder.isTypeSupported(type));
}

export function canShareMp4(file) {
  if (typeof navigator.share !== "function" || typeof navigator.canShare !== "function") return false;
  const media = file ?? new File([], "academyunwrapped.mp4", { type: "video/mp4" });
  return media.type === "video/mp4" && navigator.canShare({ files: [media] });
}

export async function recordCards({ selection, year, length, signal, progress }) {
  const options = videoOptions();
  if (!options.length) throw new Error("Tämä selain ei tue videovientiä.");
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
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
        total += item.card.style === "picks" ? 6400 : 4400;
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
    return { blob: result, extension: result.type.startsWith("video/mp4") ? "mp4" : "webm" };
  } finally {
    cancelAnimationFrame(frame);
    for (const track of stream.getTracks()) track.stop();
  }
}

export function downloadVideo(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
