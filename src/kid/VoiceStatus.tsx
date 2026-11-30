import { useSyncExternalStore } from 'react';
import { RetryIcon, SoundOffIcon } from './icons';
import { onVoiceChange, restartVoice, voiceError, voiceState } from './voice';

/**
 * If the narration can't play (recordings didn't load, or a line has no recording), says so, with a
 * "Try again" button. There is no fallback voice, so silence is never left unexplained.
 */
export default function VoiceStatus() {
  const state = useSyncExternalStore(onVoiceChange, voiceState);
  const error = useSyncExternalStore(onVoiceChange, voiceError);
  if (state !== 'failed') return null;
  return (
    <div className="voice-status error" role="alert">
      <SoundOffIcon size={30} />
      <div>
        <b>Reading aloud isn’t working right now.</b>
        <small>{error}</small>
      </div>
      <button className="kbtn ghost small" onClick={restartVoice}><RetryIcon size={20} /><span>Try again</span></button>
    </div>
  );
}
