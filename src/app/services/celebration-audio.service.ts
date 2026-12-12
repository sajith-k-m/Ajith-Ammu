import { Injectable, signal, inject, NgZone } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CelebrationAudioService {
  private readonly ngZone = inject(NgZone);
  private audio: HTMLAudioElement | null = null;
  private userExplicitlyMuted = false;
  private pausedByVideo = false;
  private wasPlayingBeforeVideo = false;
  private unlockListenersAttached = false;
  private unlockUnlisten: (() => void) | null = null;

  readonly isPlaying = signal<boolean>(false);
  readonly isMuted = signal<boolean>(false);
  readonly waitingForGesture = signal<boolean>(false);

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.audio) {
      const el = new Audio('assets/audio/celebration-melody.mp3');
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0.88;
      el.addEventListener('play', () => {
        this.isPlaying.set(true);
        this.waitingForGesture.set(false);
      });
      el.addEventListener('pause', () => {
        this.isPlaying.set(false);
      });
      this.audio = el;
    }
    return this.audio;
  }

  /**
   * Attempts immediate autoplay when the application loads.
   * If blocked by browser autoplay policy, arms a one-time gesture unlock listener
   * so the very first tap/click/key press anywhere begins playback automatically.
   */
  initAutoplay(): void {
    if (typeof window === 'undefined' || this.userExplicitlyMuted) return;
    const el = this.ensureAudio();
    if (!el) return;

    this.tryPlayAudio(el, true);
  }

  private tryPlayAudio(el: HTMLAudioElement, attachFallbackOnBlock: boolean): void {
    try {
      el.muted = false;
      this.isMuted.set(false);
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          this.isPlaying.set(true);
          this.waitingForGesture.set(false);
          this.clearUnlockListeners();
        }).catch(() => {
          this.isPlaying.set(false);
          if (attachFallbackOnBlock) {
            this.waitingForGesture.set(true);
            this.armFirstGestureUnlock();
          }
        });
      }
    } catch {
      this.isPlaying.set(false);
      if (attachFallbackOnBlock) {
        this.waitingForGesture.set(true);
        this.armFirstGestureUnlock();
      }
    }
  }

  private armFirstGestureUnlock(): void {
    if (this.unlockListenersAttached || typeof window === 'undefined') return;
    this.unlockListenersAttached = true;

    this.ngZone.runOutsideAngular(() => {
      const unlock = () => {
        if (this.userExplicitlyMuted) {
          this.clearUnlockListeners();
          return;
        }
        const el = this.ensureAudio();
        if (!el) return;
        this.ngZone.run(() => {
          this.tryPlayAudio(el, false);
        });
        this.clearUnlockListeners();
      };

      const opts: AddEventListenerOptions = { capture: true, passive: true };
      window.addEventListener('pointerdown', unlock, opts);
      window.addEventListener('touchstart', unlock, opts);
      window.addEventListener('keydown', unlock, opts);

      this.unlockUnlisten = () => {
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('touchstart', unlock, true);
        window.removeEventListener('keydown', unlock, true);
      };
    });
  }

  private clearUnlockListeners(): void {
    if (this.unlockUnlisten) {
      this.unlockUnlisten();
      this.unlockUnlisten = null;
    }
    this.unlockListenersAttached = false;
  }

  /**
   * Automatically pauses site background music when an embedded video reel plays.
   */
  pauseForVideoReel(): void {
    const el = this.audio;
    if (!this.pausedByVideo) {
      this.pausedByVideo = true;
      this.wasPlayingBeforeVideo = !!el && !el.paused && !this.userExplicitlyMuted;
    }
    this.clearUnlockListeners();
    if (el && !el.paused) {
      el.pause();
    }
  }

  /**
   * Restores site background music after scrolling away from a video reel
   * (only if it had been playing or user did not explicitly mute it).
   */
  resumeAfterVideoReel(): void {
    if (!this.pausedByVideo) return;
    this.pausedByVideo = false;
    if (this.userExplicitlyMuted || !this.wasPlayingBeforeVideo) return;
    const el = this.ensureAudio();
    if (el) {
      this.tryPlayAudio(el, true);
    }
  }

  /**
   * Toggle between audible playback and muted/paused state from any audio button.
   */
  toggleMute(): void {
    const el = this.ensureAudio();
    if (!el) return;

    if (this.isPlaying() && !this.isMuted()) {
      this.userExplicitlyMuted = true;
      this.isMuted.set(true);
      this.waitingForGesture.set(false);
      this.clearUnlockListeners();
      el.pause();
    } else {
      this.userExplicitlyMuted = false;
      this.pausedByVideo = false;
      this.isMuted.set(false);
      this.tryPlayAudio(el, false);
    }
  }
}
