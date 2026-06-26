/**
 * Web Audio API synthesizer for Prompt Lab interface sound feedback
 */

class AudioSynth {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private init() {
    try {
      if (!this.ctx) {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          this.ctx = new AudioContextClass();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch((e) => {
          console.warn("AudioContext.resume() was rejected:", e);
        });
      }
    } catch (err) {
      console.warn("AudioContext initialization failed or blocked:", err);
      this.ctx = null;
    }
  }

  public playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.08) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(volume, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context blocked by browser safety:", e);
    }
  }

  public playClick() {
    this.playTone(600, 'sine', 0.04, 0.04);
  }

  public playAdd() {
    this.playTone(523.25, 'sine', 0.15, 0.06); // C5
  }

  public playDelete() {
    this.playTone(329.63, 'sine', 0.12, 0.06); // E4
  }

  public playSuccess() {
    this.playTone(587.33, 'triangle', 0.1, 0.05); // D5
    setTimeout(() => this.playTone(698.46, 'triangle', 0.1, 0.05), 80); // F5
    setTimeout(() => this.playTone(880.00, 'triangle', 0.22, 0.05), 160); // A5
  }
}

export const audioSynth = new AudioSynth();
