/**
 * Hiệu ứng âm thanh vui nhộn tạo bằng Web Audio API (không cần tải tệp MP3 ngoài).
 * Học sinh có thể bật/tắt âm thanh bất kỳ lúc nào.
 */

let audioCtx: AudioContext | null = null;
let isSoundMuted = false;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundMuted(muted: boolean): void {
  isSoundMuted = muted;
}

export function getSoundMuted(): boolean {
  return isSoundMuted;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  delay = 0,
  volume = 0.14
): void {
  if (isSoundMuted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Âm thanh khi trả lời đúng câu hỏi */
export function playCorrectSound(): void {
  playTone(523.25, 0.14, 'triangle', 0, 0.16); // C5
  playTone(659.25, 0.14, 'triangle', 0.09, 0.16); // E5
  playTone(783.99, 0.24, 'triangle', 0.18, 0.18); // G5
}

/** Âm thanh nhẹ khi trả lời chưa đúng */
export function playWrongSound(): void {
  playTone(311.13, 0.16, 'sine', 0, 0.12); // Eb4
  playTone(246.94, 0.24, 'sine', 0.12, 0.12); // B3
}

/** Âm thanh chúc mừng hoàn thành bài hoặc nộp sản phẩm thành công */
export function playSuccessFanfare(): void {
  playTone(523.25, 0.12, 'triangle', 0, 0.15); // C5
  playTone(659.25, 0.12, 'triangle', 0.1, 0.15); // E5
  playTone(783.99, 0.12, 'triangle', 0.2, 0.15); // G5
  playTone(1046.5, 0.36, 'triangle', 0.3, 0.18); // C6
}

/** Âm thanh nhẹ khi bấm thả tim khen ngợi */
export function playHeartSound(): void {
  playTone(698.46, 0.09, 'sine', 0, 0.12); // F5
  playTone(880.0, 0.14, 'sine', 0.06, 0.12); // A5
}
