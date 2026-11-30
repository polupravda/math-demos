import type { ReactNode } from 'react';

/** What the player needs from a running storyboard (useStoryboard in ./Storyboard.tsx). */
export interface StoryControls {
  index: number;
  playing: boolean;
  ended: boolean;
  step: { caption: string } | null;
  count: number;
  play: () => void;
  pause: () => void;
  back: () => void;
  next: () => void;
}

/**
 * The frame every explainer animation shares: the stage (a concept's own SVG drawing), the big Play button before the
 * start, the caption under the stage, and the controls (back, play/pause/again, skip, and a thin progress bar).
 */
export default function StoryPlayer({ story, children }: { story: StoryControls; children: ReactNode }) {
  return (
    <div className="story">
      <div className="story-stage">
        {children}
        {story.index < 0 && (
          <button className="story-start" onClick={story.play} aria-label="Play">
            <svg viewBox="0 0 40 40" width="56" height="56" aria-hidden="true"><path d="M14 9 L32 20 L14 31 Z" fill="currentColor" strokeLinejoin="round" stroke="currentColor" strokeWidth="3" /></svg>
          </button>
        )}
      </div>

      <p className="story-caption" aria-live="polite">
        {story.step && <span key={story.index}>{story.step.caption}</span>}
      </p>

      <div className="story-controls">
        <button className="story-btn" onClick={story.back} disabled={story.index <= 0} aria-label="Back one step">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M6 5v14M19 5 9 12l10 7z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
        </button>
        <button className="story-btn big" onClick={story.playing ? story.pause : story.play} aria-label={story.playing ? 'Pause' : story.ended ? 'Watch again' : 'Play'}>
          {story.playing
            ? <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" /></svg>
            : story.ended
              ? <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              : <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>}
        </button>
        <button className="story-btn" onClick={story.next} disabled={story.index < 0 || story.index >= story.count - 1} aria-label="Skip to the next step">
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M18 5v14M5 5l10 7-10 7z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg>
        </button>
        <span className="story-progress" aria-hidden="true"><i style={{ width: `${((story.index + 1) / story.count) * 100}%` }} /></span>
      </div>
    </div>
  );
}
