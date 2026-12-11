import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { CelebrationAudioService } from './services/celebration-audio.service';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterOutlet],
  template: `
    <router-outlet />

    <!-- Global Top-Left Audio Mute/Unmute Control on Invitation Page (never collides with top-right Skip button) -->
    @if (!isPhotosRoute()) {
      <button
        type="button"
        class="global-audio-mute-btn"
        [class.playing]="audioService.isPlaying()"
        (click)="audioService.toggleMute()"
        [attr.aria-label]="audioService.isPlaying() ? 'Mute background music' : 'Unmute background music'"
      >
        @if (audioService.isPlaying()) {
          <span class="mini-eq" aria-hidden="true">
            <span class="eq-bar b1"></span>
            <span class="eq-bar b2"></span>
            <span class="eq-bar b3"></span>
          </span>
          <span class="mute-label">Mute</span>
        } @else {
          <svg viewBox="0 0 24 24" class="mute-svg" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <line x1="23" y1="9" x2="17" y2="15"></line>
            <line x1="17" y1="9" x2="23" y2="15"></line>
          </svg>
          <span class="mute-label">{{ audioService.waitingForGesture() ? 'Unmute' : 'Muted' }}</span>
        }
      </button>
    }
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
    }

    .global-audio-mute-btn {
      position: fixed;
      top: 18px;
      left: 18px;
      z-index: 95;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 15px;
      border-radius: 999px;
      background: rgba(28, 12, 17, 0.84);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(223, 178, 93, 0.45);
      color: #fbf3e6;
      font-family: var(--font-sans);
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
      transition: transform 0.25s ease, border-color 0.25s ease, background-color 0.25s ease;

      &:hover {
        transform: translateY(-1px);
        background: rgba(43, 16, 24, 0.94);
        border-color: rgba(223, 178, 93, 0.85);
      }

      &.playing {
        border-color: rgba(223, 178, 93, 0.72);
      }
    }

    .mute-svg {
      width: 14px;
      height: 14px;
      color: #dfb25d;
    }

    .mini-eq {
      display: inline-flex;
      align-items: flex-end;
      gap: 2px;
      height: 12px;

      .eq-bar {
        width: 2.5px;
        height: 12px;
        border-radius: 2px;
        background: #dfb25d;
        transform-origin: bottom center;
        animation: eqPulse 0.65s ease-in-out infinite alternate;
      }

      .b2 { animation-delay: 0.18s; }
      .b3 { animation-delay: 0.36s; }
    }

    @keyframes eqPulse {
      0% { transform: scaleY(0.32); }
      100% { transform: scaleY(1); }
    }

    @media (max-width: 600px) {
      .global-audio-mute-btn {
        top: 14px;
        left: 14px;
        padding: 7px 12px;
        font-size: 10.5px;
      }
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  readonly audioService = inject(CelebrationAudioService);
  private readonly router = inject(Router);
  readonly isPhotosRoute = signal<boolean>(false);

  private routerSub: { unsubscribe(): void } | null = null;

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.isPhotosRoute.set(window.location.pathname.startsWith('/photos'));
      this.routerSub = this.router.events.subscribe((evt) => {
        if (evt instanceof NavigationEnd) {
          this.isPhotosRoute.set(evt.urlAfterRedirects.startsWith('/photos'));
        }
      });
      this.audioService.initAutoplay();
    }
  }

  ngOnDestroy(): void {
    if (this.routerSub) {
      this.routerSub.unsubscribe();
    }
  }
}
