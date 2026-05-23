import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import './MicrophoneButton.css';

interface MicrophoneButtonProps {
  onResult: (text: string) => void;
  buttonSize?: 'small' | 'medium' | 'large';
  className?: string;
}

export function MicrophoneButton({ onResult, buttonSize = 'medium', className = '' }: MicrophoneButtonProps) {
  const { isListening, isSupported, startListening, error } = useSpeechRecognition({
    onResult: (text: string) => {
      onResult(text);
    },
    onError: (errorMsg: any) => {
      console.error('Speech error:', errorMsg);
    },
    language: 'fr-FR'
  });

  if (!isSupported) {
    return null;
  }

  const getSizeClass = () => {
    switch (buttonSize) {
      case 'small': return 'microphone-btn-small';
      case 'large': return 'microphone-btn-large';
      default: return 'microphone-btn-medium';
    }
  };

  return (
    <div className="microphone-container">
      <button
        type="button"
        className={`microphone-btn ${getSizeClass()} ${isListening ? 'listening' : ''} ${className}`}
        onClick={startListening}
        disabled={isListening}
        aria-label="Rechercher par voix"
        title="Rechercher par voix"
      >
        {isListening ? (
          <span className="microphone-icon listening">
            <span className="pulse-ring"></span>
            🎤
          </span>
        ) : (
          <span className="microphone-icon">🎤</span>
        )}
      </button>
      {error && (
        <div className="microphone-error-tooltip">
          {error}
        </div>
      )}
    </div>
  );
}