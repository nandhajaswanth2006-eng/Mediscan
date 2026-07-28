// ===== Voice Input Module =====
// Uses native Web Speech API — no external library needed

class VoiceInput {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.isSupported = false;
    this.onResult = null;
    this.onError = null;
    this.onStart = null;
    this.onEnd = null;
    this.init();
  }

  init() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported in this browser.');
      return;
    }

    this.isSupported = true;
    this.recognition = new SpeechRecognition();
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;

    this.recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(r => r[0].transcript)
        .join('');
      if (this.onResult) this.onResult(transcript, event.results[0].isFinal);
    };

    this.recognition.onerror = (event) => {
      console.error('Speech error:', event.error);
      this.isListening = false;
      if (this.onError) this.onError(event.error);
      if (this.onEnd) this.onEnd();
    };

    this.recognition.onstart = () => {
      this.isListening = true;
      if (this.onStart) this.onStart();
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (this.onEnd) this.onEnd();
    };
  }

  setLanguage(lang) {
    if (!this.recognition) return;
    const map = { en: 'en-IN', ta: 'ta-IN', hi: 'hi-IN', ml: 'ml-IN', kn: 'kn-IN', te: 'te-IN' };
    this.recognition.lang = map[lang] || 'en-IN';
  }

  start(lang) {
    if (!this.isSupported || this.isListening) return;
    this.setLanguage(lang);
    try {
      this.recognition.start();
    } catch (e) {
      console.error('Could not start recognition:', e);
    }
  }

  stop() {
    if (!this.recognition || !this.isListening) return;
    this.recognition.stop();
  }

  toggle(lang) {
    if (this.isListening) {
      this.stop();
    } else {
      this.start(lang);
    }
  }
}

window.voiceInput = new VoiceInput();
