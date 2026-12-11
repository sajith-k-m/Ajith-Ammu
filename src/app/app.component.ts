import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  signal,
  ChangeDetectionStrategy,
  NgZone
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { CelebrationAudioService } from './services/celebration-audio.service';
import { LottieVolumeIconComponent } from './components/lottie-volume-icon/lottie-volume-icon.component';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterOutlet, LottieVolumeIconComponent],
  template: `
    <router-outlet />

    <!-- Global Top-Left Lottie Volume Mute/Unmute Control on Invitation Page -->
    @if (!isPhotosRoute()) {
      <button
        type="button"
        class="global-audio-mute-btn"
        [class.playing]="audioService.isPlaying()"
        [class.is-muted]="!audioService.isPlaying()"
        (click)="audioService.toggleMute()"
        [attr.aria-label]="audioService.isPlaying() ? 'Mute background music' : 'Unmute background music'"
      >
        <app-lottie-volume-icon
          [muted]="!audioService.isPlaying()"
          [size]="20"
        />
        <span class="mute-label">
          {{ audioService.isPlaying() ? 'Mute' : (audioService.waitingForGesture() ? 'Unmute' : 'Muted') }}
        </span>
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
      padding: 7px 14px 7px 11px;
      border-radius: 999px;
      background: rgba(24, 10, 14, 0.86);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(223, 178, 93, 0.42);
      color: #fbf3e6;
      font-family: var(--font-sans);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
      transition: transform 0.25s ease, border-color 0.25s ease, background-color 0.25s ease, box-shadow 0.25s ease, opacity 0.25s ease;

      &:hover {
        transform: translateY(-1px);
        background: rgba(43, 16, 24, 0.94);
        border-color: rgba(223, 178, 93, 0.88);
      }

      &.playing {
        border-color: rgba(223, 178, 93, 0.78);
        box-shadow: 0 8px 26px rgba(223, 178, 93, 0.18), 0 4px 12px rgba(0, 0, 0, 0.24);
      }

      &.is-muted {
        background: rgba(20, 10, 13, 0.74);
        border-color: rgba(255, 240, 220, 0.24);
        color: rgba(251, 243, 230, 0.75);
      }
    }

    @media (max-width: 600px) {
      .global-audio-mute-btn {
        top: 14px;
        left: 14px;
        padding: 6px 12px 6px 9px;
        font-size: 10.5px;
      }
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  readonly audioService = inject(CelebrationAudioService);
  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);
  readonly isPhotosRoute = signal<boolean>(false);

  private routerSub: { unsubscribe(): void } | null = null;
  private protectionCleanup: (() => void) | null = null;

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.isPhotosRoute.set(window.location.pathname.startsWith('/photos'));
      this.routerSub = this.router.events.subscribe((evt) => {
        if (evt instanceof NavigationEnd) {
          this.isPhotosRoute.set(evt.urlAfterRedirects.startsWith('/photos'));
        }
      });
      this.audioService.initAutoplay();
      this.installCopyProtection();
    }
  }

  ngOnDestroy(): void {
    if (this.routerSub) {
      this.routerSub.unsubscribe();
    }
    if (this.protectionCleanup) {
      this.protectionCleanup();
    }
  }

  private installCopyProtection(): void {
    this.ngZone.runOutsideAngular(() => {
      const isEditable = (target: EventTarget | null): boolean =>
        target instanceof Element && Boolean(target.closest('input, textarea, [contenteditable="true"]'));

      const blockEvent = (e: Event) => {
        if (!isEditable(e.target)) {
          e.preventDefault();
        }
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && !isEditable(e.target)) {
          const key = e.key.toLowerCase();
          if (key === 'c' || key === 'a' || key === 'x' || key === 's') {
            e.preventDefault();
          }
        }
      };

      document.addEventListener('contextmenu', blockEvent);
      document.addEventListener('selectstart', blockEvent);
      document.addEventListener('copy', blockEvent);
      document.addEventListener('cut', blockEvent);
      document.addEventListener('dragstart', blockEvent);
      document.addEventListener('keydown', onKeyDown);

      this.protectionCleanup = () => {
        document.removeEventListener('contextmenu', blockEvent);
        document.removeEventListener('selectstart', blockEvent);
        document.removeEventListener('copy', blockEvent);
        document.removeEventListener('cut', blockEvent);
        document.removeEventListener('dragstart', blockEvent);
        document.removeEventListener('keydown', onKeyDown);
      };
    });
  }
}
