/**
 * Real browser Speech-to-Text wrapper using Web Speech API (SpeechRecognition).
 * NEVER invents or injects fake transcripts when unsupported or denied.
 */

export const SPEECH_LANG_CODES = {
  gu: 'gu-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  pa: 'pa-IN',
  en: 'en-IN',
};

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createSpeechRecognizer({
  langId = 'gu',
  onStart,
  onInterim,
  onFinal,
  onError,
  onEnd,
  timeoutMs = 60000,
}) {
  if (!isSpeechRecognitionSupported()) {
    onError?.({
      code: 'unsupported',
      message:
        'Live voice recognition is not supported in this browser. Please use Chrome/Edge or type what you want to say below.',
    });
    return null;
  }

  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = SPEECH_LANG_CODES[langId] || 'en-IN';
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition._kalasangamTimeout = setTimeout(() => {
    try {
      recognition.stop();
    } catch {
      // Ignore stop errors; onend still releases the caller state.
    }
  }, timeoutMs);

  recognition.onstart = () => {
    onStart?.();
  };

  recognition.onresult = (event) => {
    let interimText = '';
    let finalChunk = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      const text = res[0]?.transcript || '';
      if (res.isFinal) finalChunk += `${text} `;
      else interimText += text;
    }
    if (finalChunk.trim()) onFinal?.(finalChunk.trim());
    onInterim?.(interimText.trim());
  };

  recognition.onerror = (event) => {
    const code = event?.error || 'unknown';
    const messageMap = {
      'not-allowed':
        'Microphone permission was denied. Allow microphone access or type your product description below.',
      'service-not-allowed':
        'Speech recognition service is unavailable right now. Please type your description below.',
      'no-speech': 'No speech was detected. Please speak clearly or type your description below.',
      'audio-capture': 'No microphone was found on this device.',
      network: 'Speech recognition needs an internet connection in this browser.',
    };
    onError?.({
      code,
      message:
        messageMap[code] ||
        'Voice input stopped unexpectedly. Your captured transcript has been kept.',
    });
  };

  recognition.onend = () => {
    clearTimeout(recognition._kalasangamTimeout);
    onEnd?.();
  };

  return recognition;
}
