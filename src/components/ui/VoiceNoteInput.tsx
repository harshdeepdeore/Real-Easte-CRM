import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

interface VoiceNoteInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}

export const VoiceNoteInput: React.FC<VoiceNoteInputProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder = 'Add notes…',
  rows = 2,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [speechSupported] = useState(() => Boolean(getSpeechRecognitionCtor()));

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const latestValueRef = useRef(value);

  useEffect(() => {
    latestValueRef.current = value;
  }, [value]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const toggleDictation = () => {
    setVoiceError(null);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError('Voice dictation is not supported in this browser.');
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        const parts: string[] = [];
        for (let i = 0; i < event.results.length; i++) {
          const transcript = event.results[i]?.[0]?.transcript?.trim();
          if (transcript) {
            parts.push(transcript);
          }
        }
        const spoken = parts.join(' ').trim();
        if (spoken) {
          const current = latestValueRef.current.trim();
          onChange(current ? `${current} ${spoken}` : spoken);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError('Microphone access denied. Please allow mic access or type your note.');
        } else if (event.error === 'no-speech') {
          setVoiceError('No speech heard. Tap Dictate again to retry.');
        } else if (event.error !== 'aborted') {
          setVoiceError('Voice dictation interrupted. Please type or try again.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceError('Could not start voice dictation.');
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-medium text-[var(--color-ink-2)]">
          {label}
        </label>

        {speechSupported && (
          <button
            type="button"
            onClick={toggleDictation}
            aria-pressed={isListening}
            className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors border touch-hit ${
              isListening
                ? 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border-[var(--color-danger-border)]'
                : 'bg-[var(--color-surface-subtle)] text-[var(--color-ink-2)] border-[var(--color-rule)] hover:text-[var(--color-ink)] hover:border-[var(--color-rule-strong)]'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="w-3.5 h-3.5 shrink-0" />
                <span>Stop listening</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5 text-[var(--color-accent)] shrink-0" />
                <span>Voice note</span>
              </>
            )}
          </button>
        )}
      </div>

      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={isListening ? 'Listening… speak clearly' : placeholder}
        className="w-full text-sm rounded-lg border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 py-2 text-[var(--color-ink)] placeholder:text-[var(--color-muted)] hover:bg-[var(--color-surface-subtle)]/40 focus:bg-[var(--color-surface)] focus:outline focus:outline-2 focus:outline-[var(--color-focus)] focus:outline-offset-1 resize-y min-h-[68px]"
      />

      {voiceError && (
        <p role="status" className="text-xs text-[var(--color-danger)]">
          {voiceError}
        </p>
      )}
    </div>
  );
};
