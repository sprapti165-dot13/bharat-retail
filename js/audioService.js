/**
 * BharatRetail Edge AI - Web Audio API Alert Synthesizer
 * Provides standard HTML5 Web Audio API sound synthesis for real-time enterprise alerts.
 * Works zero-dependency without needing external MP3 audio assets.
 */

class AudioAlertService {
  constructor() {
    this.audioCtx = null;
    this.isMuted = false;
  }

  initContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  playAlertChime(severity = 'critical') {
    if (this.isMuted) return;

    try {
      this.initContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;

      if (severity === 'critical') {
        // High priority alarm: 3 sharp enterprise tones
        this.playTone(880, now, 0.12, 0.3);
        this.playTone(1100, now + 0.14, 0.12, 0.3);
        this.playTone(1320, now + 0.28, 0.2, 0.4);
      } else if (severity === 'warning') {
        // Warning chime: 2 pleasant tones
        this.playTone(660, now, 0.15, 0.25);
        this.playTone(880, now + 0.16, 0.25, 0.25);
      } else {
        // Info notification chime
        this.playTone(520, now, 0.1, 0.15);
        this.playTone(659, now + 0.12, 0.18, 0.15);
      }
    } catch (err) {
      console.warn('Audio Synthesis Warning:', err);
    }
  }

  playTone(freq, startTime, duration, vol = 0.2) {
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.01, startTime);
    gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }
}

// Global Singleton Export
window.audioService = new AudioAlertService();
