class AudioPlayer {
  constructor() {
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    this.notes = [784, 659, 587, 659, 784, 880, 988, 880, 784, 659, 587, 659, 784, 880, 784, 659, 587, 523, 587, 659, 784, 659, 587, 523, 587, 659, 523];
    this.durations = [0.3,0.3,0.3,0.3,0.3,0.3,0.6,0.3,0.3,0.3,0.3,0.3,0.3,0.6,0.3,0.3,0.3,0.3,0.3,0.3,0.6,0.3,0.3,0.3,0.3,0.6,1.0];
    this.currentNote = 0;
    this.isPlaying = false;
    this.startPlayback();
  }

  startPlayback() {
    if (!this.isPlaying) {
      this.isPlaying = true;
      this.playSequence();
    }
  }

  stopPlayback() {
    this.isPlaying = false;
  }

  createSquareWave(frequency) {
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
    oscillator.connect(gainNode).connect(this.audioContext.destination);
    return { oscillator, gainNode };
  }

  playSequence() {
        const startTime = this.audioContext.currentTime;
        this.notes.forEach((note, index) => {
            const time = startTime + this.durations.slice(0, index).reduce((a, b) => a + b, 0);
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode).connect(this.audioContext.destination);
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(note, time);
            
            gainNode.gain.setValueAtTime(0.5, time);
            gainNode.gain.exponentialRampToValueAtTime(0.01, time + this.durations[index]);
            
            oscillator.start(time);
            oscillator.stop(time + this.durations[index]);
            
            // 添加循环逻辑
            if (index === this.notes.length - 1) {
              oscillator.onended = () => {
                if (this.isPlaying) {
                  this.currentNote = 0;
                  this.playSequence();
                }
              };
            }
        });
    }
}

export const audioPlayer = new AudioPlayer();