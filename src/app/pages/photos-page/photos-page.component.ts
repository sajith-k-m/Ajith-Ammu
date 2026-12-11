import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  inject,
  signal,
  ChangeDetectionStrategy,
  ViewChild,
  ElementRef,
  NgZone
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CelebrationAudioService } from '../../services/celebration-audio.service';
import { LottieVolumeIconComponent } from '../../components/lottie-volume-icon/lottie-volume-icon.component';

interface GalleryPhoto {
  id: number;
  title: string;
  subtitle: string;
  chapter: string;
  placeholderTag: string;
  aspect: 'portrait' | 'landscape' | 'square';
  customImgUrl?: string;
}

type LensPhase = 'scroll' | 'auto-zoom' | 'revealing' | 'gallery';

@Component({
  selector: 'app-photos-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, LottieVolumeIconComponent],
  template: `
    <div class="photos-page-shell">
      <!-- Minimal Crisp Top Bar (No expensive backdrop-filter over animated canvas) -->
      <header class="lens-topbar">
        <a routerLink="/" class="back-invite-btn">
          <span class="back-arrow">&larr;</span>
          <span>Invitation</span>
        </a>

        <div class="topbar-brand">
          <img
            src="assets/images/logo-crest.webp"
            alt="Ajith &amp; Ammu Crest"
            width="28"
            height="28"
            class="topbar-crest"
          />
          <span class="topbar-title">AJITH &amp; AMMU &bull; LENS ARCHIVE</span>
        </div>

        <div class="lens-telemetry-hud">
          <span #hudFocal class="hud-chip" aria-hidden="true">35MM</span>
          <span #hudAperture class="hud-chip fstop" aria-hidden="true">f/2.8</span>
          <div class="intensity-pill" title="Scroll Intensity" aria-hidden="true">
            <span class="int-label">INT</span>
            <div class="int-track">
              <div #hudIntensityFill class="int-fill"></div>
            </div>
          </div>
          <button
            type="button"
            class="topbar-mute-btn"
            [class.playing]="audioService.isPlaying()"
            [class.is-muted]="!audioService.isPlaying()"
            (click)="audioService.toggleMute()"
            [attr.aria-label]="audioService.isPlaying() ? 'Mute background music' : 'Unmute background music'"
          >
            <app-lottie-volume-icon
              [muted]="!audioService.isPlaying()"
              [size]="16"
            />
            <span>{{ audioService.isPlaying() ? 'Mute' : 'Unmute' }}</span>
          </button>
        </div>
      </header>

      <!-- Fixed Cinema Lens Stage (kept mounted to guarantee instant synchronous canvas draw) -->
      <div
        class="cinema-fixed-overlay"
        [class.fading-out]="phase() === 'revealing'"
        [class.is-hidden]="phase() === 'gallery'"
        [style.pointer-events]="phase() === 'scroll' ? 'none' : 'auto'"
        aria-hidden="true"
      >
          <!-- Full-Viewport Retina Canvas: 100% stutter-free 8-blade iris, calibrated dial, zoom & blackout -->
          <canvas #lensCanvas class="lens-retina-canvas"></canvas>

          <!-- Editorial Framing Overlay -->
          <div class="lens-stage-grid">
            <div #leftEditorial class="lens-col-left">
              <span class="media-eyebrow">03 &mdash; THROUGH THE LENS</span>
              <h1 class="media-headline">
                Pictures, or it<br />didn&rsquo;t happen.
              </h1>
              <p class="media-subcopy">
                Every glance held a promise, every moment framed in 35mm glass.
                Scroll smoothly to stop down the shutter and zoom into the lens &mdash;
                once aligned, it pulls you straight inside.
              </p>

              <div class="scroll-cue-row">
                <span class="cue-dot"></span>
                <span class="cue-text">SCROLL &amp; USE SCROLL INTENSITY TO ZOOM IN</span>
              </div>
            </div>

            <!-- Anchor slot measured once on resize to position canvas lens perfectly -->
            <div class="lens-col-center">
              <div #lensAnchor class="lens-anchor-slot"></div>
            </div>

            <div #rightEditorial class="lens-col-right">
              <span class="archive-heading">AJITH &amp; AMMU ARCHIVE</span>
              <ul class="archive-list">
                <li><span class="star">*</span> Portrait Framing</li>
                <li><span class="star">*</span> Engagement &amp; Proposals</li>
                <li><span class="star">*</span> Golden Sunset Reels</li>
                <li><span class="star">*</span> Candid Laughter</li>
                <li><span class="star">*</span> Sacred Muhurtham</li>
              </ul>
            </div>
          </div>

          <!-- Pure Black Curtain overlay for smooth gallery cross-fade -->
          <div
            #pureBlackVeil
            class="pure-black-veil"
            [class.visible]="phase() === 'revealing'"
          ></div>
      </div>

      <!-- Scroll Trigger Runway (active only during initial scroll-control phase) -->
      @if (phase() === 'scroll' || phase() === 'auto-zoom') {
        <div #scrollTriggerTrack class="lens-scroll-trigger-track" aria-hidden="true"></div>
      }

      <!-- Darkroom Exhibition Gallery (Revealed immediately after smooth blackout) -->
      <section
        class="darkroom-gallery-stage"
        [class.ready]="phase() === 'gallery' || phase() === 'revealing'"
        aria-label="Curated Wedding Photo Gallery"
      >
        <div class="darkroom-container">
          <div class="gallery-intro-head">
            <span class="gallery-eyebrow">AJITH &amp; AMMU GALLERY</span>
            <h2 class="gallery-title">Our Story in Frames</h2>
            <p class="gallery-sub">
              Tap any photograph frame below to inspect or preview your own cherished photographs.
            </p>
          </div>

          <div class="darkroom-grid">
            @for (photo of photos(); track photo.id) {
              <article
                class="darkroom-card {{ photo.aspect }}"
                (click)="openLightbox(photo)"
                tabindex="0"
                (keydown.enter)="openLightbox(photo)"
              >
                <div class="card-media-box">
                  @if (photo.customImgUrl) {
                    <img [src]="photo.customImgUrl" [alt]="photo.title" class="uploaded-photo" />
                  } @else {
                    <div class="darkroom-placeholder frame-{{ photo.id }}">
                      <div class="viewfinder-marks" aria-hidden="true">
                        <span class="vf-tl"></span>
                        <span class="vf-tr"></span>
                        <span class="vf-bl"></span>
                        <span class="vf-br"></span>
                      </div>
                      <span class="film-frame-no">FRAME 0{{ photo.id }}</span>
                      <svg viewBox="0 0 80 80" class="film-crest-svg" aria-hidden="true">
                        <circle cx="40" cy="40" r="30" fill="none" stroke="rgba(223,178,93,0.45)" stroke-width="1" stroke-dasharray="3 3" />
                        <circle cx="40" cy="40" r="14" fill="none" stroke="rgba(223,178,93,0.6)" stroke-width="1.2" />
                        <circle cx="40" cy="40" r="3" fill="#dfb25d" />
                      </svg>
                      <span class="placeholder-chapter">{{ photo.chapter }}</span>
                    </div>
                  }
                </div>

                <div class="card-caption">
                  <div class="caption-meta">
                    <span class="frame-tag">{{ photo.placeholderTag }}</span>
                    <span class="open-cue">Inspect / Upload &rsaquo;</span>
                  </div>
                  <h3 class="caption-title">{{ photo.title }}</h3>
                  <p class="caption-sub">{{ photo.subtitle }}</p>
                </div>
              </article>
            }
          </div>

          <div class="darkroom-footer-actions">
            <button type="button" class="replay-lens-btn" (click)="replayLensIntro()">
              <span>&uarr; Replay Camera Lens Intro</span>
            </button>
            <a routerLink="/" class="return-home-btn">
              <span>&larr; Return to Wedding Invitation</span>
            </a>
          </div>
        </div>
      </section>

      <!-- Fullscreen Darkroom Lightbox Modal -->
      @if (activePhoto()) {
        <div class="lightbox-backdrop" (click)="closeLightbox()" role="dialog" aria-modal="true">
          <div class="lightbox-dialog" (click)="$event.stopPropagation()">
            <button type="button" class="lightbox-close" (click)="closeLightbox()" aria-label="Close viewer">&times;</button>

            <div class="lightbox-header">
              <span class="lb-chapter">{{ activePhoto()?.chapter }}</span>
              <h3 class="lb-title">{{ activePhoto()?.title }}</h3>
              <p class="lb-sub">{{ activePhoto()?.subtitle }}</p>
            </div>

            <div class="lightbox-stage">
              @if (activePhoto()?.customImgUrl) {
                <img [src]="activePhoto()?.customImgUrl" [alt]="activePhoto()?.title" class="lb-image" />
              } @else {
                <div class="lb-empty-preview">
                  <span class="lb-tag">{{ activePhoto()?.placeholderTag }}</span>
                  <p>Upload a wedding photograph below to preview it inside this frame.</p>
                </div>
              }
            </div>

            <div class="lightbox-controls">
              <button type="button" class="lb-nav-btn" (click)="stepLightbox(-1)">&larr; Prev</button>

              <label class="lb-upload-btn">
                <input type="file" accept="image/*" (change)="onPhotoFileSelected($event)" hidden />
                <span>Upload Photo</span>
              </label>

              @if (activePhoto()?.customImgUrl) {
                <button type="button" class="lb-clear-btn" (click)="clearCustomPhoto()">Reset</button>
              }

              <button type="button" class="lb-nav-btn" (click)="stepLightbox(1)">Next &rarr;</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
      background: #0a0708;
      color: #f4ece1;
      font-family: var(--font-sans);
    }

    .photos-page-shell {
      position: relative;
      width: 100%;
      min-height: 100vh;
      overflow-x: clip;
    }

    /* Crisp Translucent Topbar (zero backdrop-filter overhead during 60fps canvas animation) */
    .lens-topbar {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translate3d(-50%, 0, 0);
      width: min(1160px, calc(100vw - 32px));
      padding: 10px 18px;
      border-radius: 999px;
      background: rgba(16, 11, 11, 0.9);
      border: 1px solid rgba(255, 240, 220, 0.14);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      z-index: 90;
    }

    .back-invite-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: #f4ece1;
      text-decoration: none;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 240, 220, 0.16);
      transition: background-color 0.25s ease, border-color 0.25s ease;

      &:hover {
        background: rgba(223, 178, 93, 0.14);
        border-color: rgba(223, 178, 93, 0.55);
      }
    }

    .topbar-brand {
      display: flex;
      align-items: center;
      gap: 10px;

      .topbar-crest {
        width: 28px;
        height: 28px;
        object-fit: contain;
        border-radius: 50%;
      }

      .topbar-title {
        font-family: var(--font-serif);
        font-size: 12px;
        letter-spacing: 0.16em;
        color: rgba(244, 236, 225, 0.88);
      }
    }

    .lens-telemetry-hud {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 11px;
      letter-spacing: 0.1em;
      color: rgba(244, 236, 225, 0.78);

      .hud-chip {
        font-variant-numeric: tabular-nums;
        padding: 4px 8px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.08);

        &.fstop {
          color: #e4a35d;
        }
      }

      .intensity-pill {
        display: flex;
        align-items: center;
        gap: 6px;

        .int-label {
          font-size: 10px;
          color: rgba(244, 236, 225, 0.5);
        }

        .int-track {
          width: 44px;
          height: 5px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.1);
          overflow: hidden;
        }

        .int-fill {
          width: 100%;
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #dfb25d, #d44d38);
          transform-origin: left center;
          transform: scaleX(0.08);
          will-change: transform;
        }
      }

      .topbar-mute-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: rgba(223, 178, 93, 0.14);
        border: 1px solid rgba(223, 178, 93, 0.48);
        color: #fbf3e6;
        border-radius: 999px;
        padding: 4px 10px 4px 8px;
        font-size: 10.5px;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;
        transition: background-color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;

        &:hover {
          background: rgba(223, 178, 93, 0.28);
          border-color: rgba(223, 178, 93, 0.85);
        }

        &.is-muted {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 240, 220, 0.2);
          color: rgba(251, 243, 230, 0.72);
        }
      }
    }

    @media (max-width: 720px) {
      .topbar-brand .topbar-title {
        display: none;
      }
      .lens-telemetry-hud .intensity-pill {
        display: none;
      }
    }

    /* Fixed Cinema Stage Overlay */
    .cinema-fixed-overlay {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      background: #120e0d;
      z-index: 60;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 1;
      transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1);

      &.fading-out {
        opacity: 0;
        pointer-events: none !important;
      }

      &.is-hidden {
        display: none;
      }
    }

    .lens-retina-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      z-index: 5;
      pointer-events: none;
    }

    .lens-stage-grid {
      position: relative;
      width: min(1240px, 100%);
      padding: 72px 32px 32px;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: clamp(20px, 3vw, 48px);
      z-index: 6;
      pointer-events: none;
    }

    .lens-col-left {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 380px;
      will-change: transform, opacity;
    }

    .media-eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.2em;
      color: #c84b36;
      text-transform: uppercase;
    }

    .media-headline {
      font-family: var(--font-sans);
      font-size: clamp(32px, 4.1vw, 52px);
      font-weight: 800;
      line-height: 1.02;
      letter-spacing: -0.025em;
      color: #f4ece1;
      margin: 0;
    }

    .media-subcopy {
      font-size: 14px;
      line-height: 1.6;
      color: rgba(244, 236, 225, 0.72);
      margin: 0;
    }

    .scroll-cue-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 8px;

      .cue-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #d95a42;
        box-shadow: 0 0 12px rgba(217, 90, 66, 0.85);
        animation: pulseBeacon 1.6s ease-in-out infinite;
      }

      .cue-text {
        font-size: 10.5px;
        font-weight: 600;
        letter-spacing: 0.14em;
        color: rgba(244, 236, 225, 0.6);
      }
    }

    @keyframes pulseBeacon {
      0%, 100% { opacity: 0.45; transform: scale(0.9); }
      50% { opacity: 1; transform: scale(1.25); }
    }

    .lens-col-center {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .lens-anchor-slot {
      width: clamp(270px, 34vw, 410px);
      height: clamp(270px, 34vw, 410px);
    }

    .lens-col-right {
      justify-self: end;
      display: flex;
      flex-direction: column;
      gap: 14px;
      min-width: 210px;
      will-change: transform, opacity;
    }

    .archive-heading {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.16em;
      color: rgba(244, 236, 225, 0.85);
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(200, 75, 54, 0.7);
    }

    .archive-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-size: 13.5px;
      color: rgba(244, 236, 225, 0.75);

      .star {
        color: #c84b36;
        margin-right: 8px;
        font-weight: 700;
      }
    }

    @media (max-width: 960px) {
      .lens-stage-grid {
        grid-template-columns: 1fr;
        grid-template-rows: auto auto;
        justify-items: center;
        text-align: center;
        gap: 24px;
        padding: 78px 20px 24px;
      }

      .lens-col-left {
        align-items: center;
        order: 1;
        gap: 10px;
      }

      .lens-col-center {
        order: 2;
      }

      .lens-anchor-slot {
        width: clamp(220px, 60vw, 290px);
        height: clamp(220px, 60vw, 290px);
      }

      .lens-col-right {
        display: none;
      }
    }

    .pure-black-veil {
      position: absolute;
      inset: 0;
      background: #040304;
      opacity: 0;
      pointer-events: none;
      z-index: 15;

      &.visible {
        opacity: 1;
      }
    }

    /* Compact scroll trigger track: ~500px scroll engages auto-zoom takeover */
    .lens-scroll-trigger-track {
      position: relative;
      width: 100%;
      height: calc(100vh + 520px);
      pointer-events: none;
    }

    /* Darkroom Photo Gallery Stage */
    .darkroom-gallery-stage {
      position: relative;
      width: 100%;
      min-height: 100vh;
      background: radial-gradient(ellipse 80% 55% at 50% 10%, #1c0f13 0%, #0d0709 62%, #070405 100%);
      padding: 112px 24px 110px;
      z-index: 10;
    }

    .darkroom-container {
      width: 100%;
      max-width: 1120px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 48px;
    }

    .gallery-intro-head {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;

      .gallery-eyebrow {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.24em;
        color: #dfb25d;
      }

      .gallery-title {
        font-family: var(--font-serif);
        font-size: clamp(30px, 5vw, 48px);
        font-weight: 400;
        color: #fbf3e6;
        margin: 0;
      }

      .gallery-sub {
        max-width: 560px;
        font-size: 14.5px;
        line-height: 1.65;
        color: rgba(244, 236, 225, 0.7);
        margin: 0;
      }
    }

    .darkroom-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }

    @media (max-width: 900px) {
      .darkroom-grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 600px) {
      .darkroom-grid {
        grid-template-columns: 1fr;
      }
    }

    .darkroom-card {
      background: rgba(28, 17, 20, 0.88);
      border: 1px solid rgba(223, 178, 93, 0.24);
      border-radius: 14px;
      overflow: hidden;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s ease, box-shadow 0.35s ease;

      &:hover {
        transform: translateY(-6px);
        border-color: rgba(223, 178, 93, 0.68);
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.55);
      }
    }

    .card-media-box {
      position: relative;
      width: 100%;
      aspect-ratio: 4 / 3;
      background: radial-gradient(circle at 50% 45%, #2b1318 0%, #11080a 100%);
      overflow: hidden;

      .uploaded-photo {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
    }

    .darkroom-placeholder {
      position: relative;
      width: 100%;
      height: 100%;
      padding: 18px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;

      .film-frame-no {
        font-size: 10px;
        letter-spacing: 0.22em;
        color: rgba(223, 178, 93, 0.72);
      }

      .film-crest-svg {
        width: 68px;
        height: 68px;
      }

      .placeholder-chapter {
        font-family: var(--font-serif);
        font-size: 12px;
        letter-spacing: 0.14em;
        color: rgba(244, 236, 225, 0.78);
        text-transform: uppercase;
      }
    }

    .viewfinder-marks {
      position: absolute;
      inset: 14px;
      pointer-events: none;

      span {
        position: absolute;
        width: 12px;
        height: 12px;
        border-color: rgba(223, 178, 93, 0.42);
        border-style: solid;
      }

      .vf-tl { top: 0; left: 0; border-width: 1.5px 0 0 1.5px; }
      .vf-tr { top: 0; right: 0; border-width: 1.5px 1.5px 0 0; }
      .vf-bl { bottom: 0; left: 0; border-width: 0 0 1.5px 1.5px; }
      .vf-br { bottom: 0; right: 0; border-width: 0 1.5px 1.5px 0; }
    }

    .card-caption {
      padding: 16px 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;

      .caption-meta {
        display: flex;
        justify-content: space-between;
        font-size: 10.5px;
        letter-spacing: 0.12em;
        color: #dfb25d;
        text-transform: uppercase;
      }

      .open-cue {
        color: rgba(244, 236, 225, 0.6);
      }

      .caption-title {
        font-family: var(--font-serif);
        font-size: 19px;
        font-weight: 600;
        color: #fbf3e6;
        margin: 2px 0 0;
      }

      .caption-sub {
        font-size: 13px;
        color: rgba(244, 236, 225, 0.65);
        margin: 0;
      }
    }

    .darkroom-footer-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 16px;
      padding-top: 12px;
    }

    .replay-lens-btn,
    .return-home-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 12px 26px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
      transition: transform 0.25s ease, background-color 0.25s ease, border-color 0.25s ease;
    }

    .replay-lens-btn {
      background: rgba(223, 178, 93, 0.12);
      border: 1px solid rgba(223, 178, 93, 0.48);
      color: #fbf3e6;

      &:hover {
        transform: translateY(-2px);
        background: rgba(223, 178, 93, 0.24);
      }
    }

    .return-home-btn {
      background: #fbf3e6;
      border: 1px solid #fbf3e6;
      color: #210a0f;

      &:hover {
        transform: translateY(-2px);
        background: #dfb25d;
        border-color: #dfb25d;
      }
    }

    /* Lightbox Modal */
    .lightbox-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(6, 4, 5, 0.88);
      backdrop-filter: blur(12px);
      z-index: 120;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .lightbox-dialog {
      position: relative;
      width: min(640px, 100%);
      background: #170d10;
      border: 1px solid rgba(223, 178, 93, 0.36);
      border-radius: 18px;
      padding: 28px;
      display: flex;
      flex-direction: column;
      gap: 18px;
      box-shadow: 0 32px 72px rgba(0, 0, 0, 0.75);
    }

    .lightbox-close {
      position: absolute;
      top: 14px;
      right: 16px;
      background: none;
      border: none;
      color: rgba(244, 236, 225, 0.75);
      font-size: 28px;
      cursor: pointer;
      line-height: 1;
    }

    .lightbox-header {
      .lb-chapter {
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.2em;
        color: #dfb25d;
        text-transform: uppercase;
      }
      .lb-title {
        font-family: var(--font-serif);
        font-size: 24px;
        color: #fbf3e6;
        margin: 6px 0 4px;
      }
      .lb-sub {
        font-size: 13.5px;
        color: rgba(244, 236, 225, 0.7);
        margin: 0;
      }
    }

    .lightbox-stage {
      width: 100%;
      aspect-ratio: 4 / 3;
      border-radius: 12px;
      overflow: hidden;
      background: #0b0607;
      border: 1px solid rgba(223, 178, 93, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;

      .lb-image {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .lb-empty-preview {
        text-align: center;
        padding: 24px;
        color: rgba(244, 236, 225, 0.68);
        font-size: 14px;

        .lb-tag {
          display: inline-block;
          margin-bottom: 10px;
          font-size: 11px;
          letter-spacing: 0.2em;
          color: #dfb25d;
          text-transform: uppercase;
        }
      }
    }

    .lightbox-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .lb-nav-btn,
    .lb-upload-btn,
    .lb-clear-btn {
      padding: 9px 18px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    .lb-nav-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.16);
      color: #fbf3e6;
    }

    .lb-upload-btn {
      background: linear-gradient(135deg, #dfb25d, #b87e30);
      color: #1f0a0e;
      border: none;
    }

    .lb-clear-btn {
      background: rgba(200, 75, 54, 0.18);
      border: 1px solid rgba(200, 75, 54, 0.48);
      color: #f8b4a6;
    }
  `]
})
export class PhotosPageComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);
  readonly audioService = inject(CelebrationAudioService);

  @ViewChild('lensCanvas') private canvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('lensAnchor') private anchorRef?: ElementRef<HTMLElement>;
  @ViewChild('leftEditorial') private leftColRef?: ElementRef<HTMLElement>;
  @ViewChild('rightEditorial') private rightColRef?: ElementRef<HTMLElement>;
  @ViewChild('hudFocal') private hudFocalRef?: ElementRef<HTMLElement>;
  @ViewChild('hudAperture') private hudApertureRef?: ElementRef<HTMLElement>;
  @ViewChild('hudIntensityFill') private hudIntensityFillRef?: ElementRef<HTMLElement>;

  readonly phase = signal<LensPhase>('scroll');

  readonly photos = signal<GalleryPhoto[]>([
    { id: 1, title: 'The Groom & Bride', subtitle: 'Ajith & Ammu • Eternal Promise', chapter: 'Chapter I', placeholderTag: 'Portrait Frame 01', aspect: 'portrait' },
    { id: 2, title: 'Where Destiny Began', subtitle: 'The first smile that changed everything', chapter: 'Chapter II', placeholderTag: 'Story Frame 02', aspect: 'landscape' },
    { id: 3, title: 'Golden Sunsets', subtitle: 'Quiet moments lost in time', chapter: 'Chapter III', placeholderTag: 'Memory Frame 03', aspect: 'square' },
    { id: 4, title: 'The Proposal', subtitle: 'Under the starlight canopy', chapter: 'Chapter IV', placeholderTag: 'Romance Frame 04', aspect: 'landscape' },
    { id: 5, title: 'Laughter & Little Things', subtitle: 'A thousand reasons to smile', chapter: 'Chapter V', placeholderTag: 'Candid Frame 05', aspect: 'square' },
    { id: 6, title: 'Walking Into Forever', subtitle: 'The beginning of our greatest adventure', chapter: 'Chapter VI', placeholderTag: 'Celebration Frame 06', aspect: 'portrait' }
  ]);

  readonly activePhoto = signal<GalleryPhoto | null>(null);

  private rafId: number | null = null;
  private scrollUnlisten: (() => void) | null = null;
  private wheelUnlisten: (() => void) | null = null;
  private resizeUnlisten: (() => void) | null = null;
  private revealTimerId: number | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private ctx: CanvasRenderingContext2D | null = null;
  private vw = 1280;
  private vh = 800;
  private dpr = 1;
  private anchorCx = 640;
  private anchorCy = 400;
  private baseRadius = 180;

  // Normalized total progress:
  // 0.00 -> 0.42: Scroll & scroll-intensity controlled stop-down + zoom build-up
  // 0.42 -> 1.00: Automatic cinema zoom-in -> smooth pure blackout -> reveal photos!
  private readonly AUTO_TRIGGER_P = 0.42;
  private readonly SCROLL_TRIGGER_DISTANCE = 440; // px scrolled before auto-takeover kicks in

  private currentP = 0;
  private targetScrollP = 0;
  private targetIntensity = 0;
  private smoothedIntensity = 0;
  private signedVelocity = 0;
  private lastScrollY = 0;
  private lastTime = 0;
  private autoStartTime = 0;
  private autoStartP = 0.42;
  private lastHudFocal = '';
  private lastHudFstop = '';
  private needsRender = true;

  private readonly focalMarks = [
    { deg: 0, label: '35' },
    { deg: 60, label: '50' },
    { deg: 120, label: '85' },
    { deg: 180, label: '135' },
    { deg: 240, label: '200' },
    { deg: 300, label: '24' }
  ];

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }

  ngAfterViewInit(): void {
    if (typeof window !== 'undefined') {
      this.initLensEngine();
    }
  }

  ngOnDestroy(): void {
    this.teardownListeners();
  }

  replayLensIntro(): void {
    if (typeof window === 'undefined') return;
    this.teardownListeners();
    this.currentP = 0;
    this.targetScrollP = 0;
    this.targetIntensity = 0;
    this.smoothedIntensity = 0;
    this.signedVelocity = 0;
    this.lastScrollY = 0;
    this.phase.set('scroll');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    requestAnimationFrame(() => this.initLensEngine());
  }

  openLightbox(photo: GalleryPhoto): void {
    this.activePhoto.set(photo);
  }

  closeLightbox(): void {
    this.activePhoto.set(null);
  }

  stepLightbox(dir: 1 | -1): void {
    const current = this.activePhoto();
    if (!current) return;
    const list = this.photos();
    const idx = list.findIndex((p) => p.id === current.id);
    if (idx < 0) return;
    this.activePhoto.set(list[(idx + dir + list.length) % list.length]);
  }

  onPhotoFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || !input.files[0]) return;
    const current = this.activePhoto();
    if (!current) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      this.photos.update((list) =>
        list.map((p) => (p.id === current.id ? { ...p, customImgUrl: dataUrl } : p))
      );
      this.activePhoto.set({ ...current, customImgUrl: dataUrl });
    };
    reader.readAsDataURL(input.files[0]);
  }

  clearCustomPhoto(): void {
    const current = this.activePhoto();
    if (!current) return;
    this.photos.update((list) =>
      list.map((p) => (p.id === current.id ? { ...p, customImgUrl: undefined } : p))
    );
    this.activePhoto.set({ ...current, customImgUrl: undefined });
  }

  private teardownListeners(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.revealTimerId !== null) {
      clearTimeout(this.revealTimerId);
      this.revealTimerId = null;
    }
    if (this.scrollUnlisten) {
      this.scrollUnlisten();
      this.scrollUnlisten = null;
    }
    if (this.wheelUnlisten) {
      this.wheelUnlisten();
      this.wheelUnlisten = null;
    }
    if (this.resizeUnlisten) {
      this.resizeUnlisten();
      this.resizeUnlisten = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }

  private initLensEngine(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      this.phase.set('gallery');
      return;
    }

    this.ctx = canvas.getContext('2d', { alpha: false });
    this.measureCanvas();

    // Draw initial frame synchronously so lens never blinks or half-renders on page entry
    this.drawAndSyncUI(0, 0);

    // Ensure accurate geometry right after layout/fonts settle
    requestAnimationFrame(() => {
      this.measureCanvas();
      this.drawAndSyncUI(this.currentP, this.smoothedIntensity);
    });

    this.ngZone.runOutsideAngular(() => {
      this.lastScrollY = window.scrollY;
      this.lastTime = performance.now();

      const ensureLoop = () => {
        if (this.rafId === null) {
          this.rafId = requestAnimationFrame(tick);
        }
      };

      const tick = (now: number) => {
        this.rafId = null;
        const dtMs = Math.min(34, Math.max(8, now - this.lastTime));
        this.lastTime = now;

        const currentPhase = this.phase();
        if (currentPhase === 'revealing' || currentPhase === 'gallery') return;

        // Smooth asymmetric scroll intensity spring
        const attack = this.targetIntensity > this.smoothedIntensity ? 0.3 : 0.085;
        this.smoothedIntensity += (this.targetIntensity - this.smoothedIntensity) * attack;
        this.targetIntensity *= Math.pow(0.84, dtMs / 16);
        this.signedVelocity *= Math.pow(0.86, dtMs / 16);
        if (this.smoothedIntensity < 0.002) this.smoothedIntensity = 0;
        if (Math.abs(this.signedVelocity) < 0.02) this.signedVelocity = 0;

        if (currentPhase === 'scroll') {
          // Exponential frame-rate-independent lerp toward scroll target
          const lerpAlpha = 1 - Math.pow(1 - 0.18, dtMs / 16);
          const diff = this.targetScrollP - this.currentP;
          this.currentP = Math.abs(diff) < 0.0004 ? this.targetScrollP : this.currentP + diff * lerpAlpha;

          // Trigger automatic cinema zoom-in -> blackout finale once threshold zoom reached!
          if (this.currentP >= this.AUTO_TRIGGER_P - 0.015) {
            this.autoStartTime = now;
            this.autoStartP = this.currentP;
            this.ngZone.run(() => this.phase.set('auto-zoom'));
            this.needsRender = true;
          }
        } else if (currentPhase === 'auto-zoom') {
          // 1.18s silky time-driven exponential dive straight into center + blackout
          const elapsed = now - this.autoStartTime;
          const autoT = Math.min(1, elapsed / 1180);
          // Smooth quintic acceleration into the lens
          const eased = autoT < 0.5
            ? 4 * autoT * autoT * autoT
            : 1 - Math.pow(-2 * autoT + 2, 3) / 2;

          this.currentP = this.autoStartP + (1 - this.autoStartP) * eased;
          this.smoothedIntensity = Math.max(this.smoothedIntensity, Math.sin(autoT * Math.PI) * 0.72);

          if (autoT >= 1) {
            this.drawAndSyncUI(1, 0);
            // Smooth pure black beat -> cross-fade directly into photos at y=0
            this.revealTimerId = window.setTimeout(() => {
              this.ngZone.run(() => {
                this.phase.set('revealing');
                window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                this.revealTimerId = window.setTimeout(() => {
                  this.phase.set('gallery');
                }, 620);
              });
            }, 130);
            return;
          }
        }

        this.drawAndSyncUI(this.currentP, this.smoothedIntensity);

        const activeAuto = this.phase() === 'auto-zoom';
        const unsettledScroll =
          Math.abs(this.targetScrollP - this.currentP) > 0.0004 ||
          this.smoothedIntensity > 0.003 ||
          this.targetIntensity > 0.003 ||
          this.needsRender;
        this.needsRender = false;

        if (activeAuto || unsettledScroll) {
          this.rafId = requestAnimationFrame(tick);
        }
      };

      const onScroll = () => {
        if (this.phase() !== 'scroll') return;
        const now = performance.now();
        const y = window.scrollY;
        const dt = Math.max(8, now - this.lastTime);
        const dy = y - this.lastScrollY;
        const vel = dy / dt;

        this.targetScrollP = Math.min(this.AUTO_TRIGGER_P, Math.max(0, y / this.SCROLL_TRIGGER_DISTANCE) * this.AUTO_TRIGGER_P);
        this.targetIntensity = Math.max(this.targetIntensity, Math.min(1.5, Math.abs(vel) * 1.15));
        this.signedVelocity = Math.max(-28, Math.min(28, vel * 14));

        this.lastScrollY = y;
        ensureLoop();
      };

      const onWheel = (e: WheelEvent) => {
        if (this.phase() !== 'scroll') return;
        const burst = Math.min(1.4, Math.abs(e.deltaY) / 130);
        this.targetIntensity = Math.max(this.targetIntensity, burst);
        ensureLoop();
      };

      const onResize = () => {
        this.measureCanvas();
        this.needsRender = true;
        ensureLoop();
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('wheel', onWheel, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      this.scrollUnlisten = () => window.removeEventListener('scroll', onScroll);
      this.wheelUnlisten = () => window.removeEventListener('wheel', onWheel);
      this.resizeUnlisten = () => window.removeEventListener('resize', onResize);

      if (typeof ResizeObserver !== 'undefined' && this.anchorRef?.nativeElement) {
        this.resizeObserver = new ResizeObserver(() => {
          this.measureCanvas();
          this.needsRender = true;
          ensureLoop();
        });
        this.resizeObserver.observe(this.anchorRef.nativeElement);
      }
    });
  }

  private measureCanvas(): void {
    const canvas = this.canvasRef?.nativeElement;
    const anchor = this.anchorRef?.nativeElement;
    if (!canvas || typeof window === 'undefined') return;

    this.vw = window.innerWidth || 1280;
    this.vh = window.innerHeight || 800;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(this.vw * this.dpr);
    canvas.height = Math.round(this.vh * this.dpr);

    if (anchor) {
      const rect = anchor.getBoundingClientRect();
      if (rect.width > 40) {
        this.anchorCx = rect.left + rect.width / 2;
        this.anchorCy = rect.top + rect.height / 2;
        this.baseRadius = rect.width * 0.48;
        return;
      }
    }
    this.anchorCx = this.vw / 2;
    this.anchorCy = this.vh / 2;
    this.baseRadius = Math.min(this.vw, this.vh) * 0.24;
  }

  private drawAndSyncUI(p: number, intensity: number): void {
    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const easeInOut = (v: number) => {
      const t = clamp01(v);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };
    const easeInCubic = (v: number) => {
      const t = clamp01(v);
      return t * t * t;
    };

    // 1. Fade editorial side copy cleanly away as zoom builds
    const textFadeT = easeInOut((p - 0.16) / 0.24);
    const leftEl = this.leftColRef?.nativeElement;
    const rightEl = this.rightColRef?.nativeElement;
    if (leftEl) {
      leftEl.style.opacity = (1 - textFadeT).toFixed(3);
      leftEl.style.transform = `translate3d(${(-textFadeT * 75).toFixed(1)}px, 0, 0)`;
    }
    if (rightEl) {
      rightEl.style.opacity = (1 - textFadeT).toFixed(3);
      rightEl.style.transform = `translate3d(${(textFadeT * 75).toFixed(1)}px, 0, 0)`;
    }

    // 2. Lens parameters
    // 0 -> 0.42: Scroll-driven iris stop-down (76 -> 16) + gentle zoom build (1x -> 2.4x)
    // 0.42 -> 1.0: Exponential dive (2.4x -> 17x) + pure blackout
    const zoomRaw = clamp01((p - 0.18) / 0.68);
    const zoomExp = Math.pow(17.5, zoomRaw * 0.72 + easeInCubic(zoomRaw) * 0.28);
    const zoomScale = zoomExp * (1 + intensity * 0.12 * (0.25 + zoomRaw));

    const stopDownT = easeInOut(p / 0.34);
    const diveOpenT = easeInOut((p - 0.46) / 0.34);
    const holeFrac = Math.max(0.08, 0.48 - stopDownT * 0.36 + diveOpenT * 0.18 - intensity * 0.03);
    const spinRad = p * 1.15 - this.signedVelocity * 0.012;
    const dialAngleRad = -(p * 3.1) - this.signedVelocity * 0.016;

    // Smoothly center lens coordinates during mobile zoom-in so dive aims at screen center
    const centerShiftT = easeInOut((p - 0.20) / 0.28);
    const cx = this.anchorCx + (this.vw / 2 - this.anchorCx) * centerShiftT;
    const cy = this.anchorCy + (this.vh / 2 - this.anchorCy) * centerShiftT;

    // Pure smooth blackout near zoom finale (no overlay text)
    const blackoutAlpha = easeInOut((p - 0.72) / 0.22);

    this.renderLensCanvas(cx, cy, zoomScale, dialAngleRad, holeFrac, spinRad, intensity, zoomRaw, blackoutAlpha);

    // 3. Telemetry HUD (direct DOM text updates only when discrete step changes)
    const focalList = [35, 50, 85, 135, 200];
    const focalStr = `${focalList[Math.min(focalList.length - 1, Math.floor(p * focalList.length))]}MM`;
    if (focalStr !== this.lastHudFocal && this.hudFocalRef?.nativeElement) {
      this.hudFocalRef.nativeElement.textContent = focalStr;
      this.lastHudFocal = focalStr;
    }

    const fStops = ['f/2.8', 'f/4.0', 'f/5.6', 'f/8.0', 'f/11', 'f/16'];
    const fStr = fStops[Math.min(fStops.length - 1, Math.floor(clamp01(p / 0.38) * fStops.length))];
    if (fStr !== this.lastHudFstop && this.hudApertureRef?.nativeElement) {
      this.hudApertureRef.nativeElement.textContent = fStr;
      this.lastHudFstop = fStr;
    }

    const intFill = this.hudIntensityFillRef?.nativeElement;
    if (intFill) {
      intFill.style.transform = `scaleX(${Math.max(0.08, Math.min(1, intensity / 1.1)).toFixed(3)})`;
    }
  }

  private renderLensCanvas(
    cx: number,
    cy: number,
    zoomScale: number,
    dialAngleRad: number,
    holeFrac: number,
    spinRad: number,
    intensity: number,
    zoomRaw: number,
    blackoutAlpha: number
  ): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.vw;
    const h = this.vh;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Studio background + warm crimson-amber lens glow reacting to scroll intensity
    ctx.fillStyle = '#120e0d';
    ctx.fillRect(0, 0, w, h);

    const glowR = Math.max(w, h) * (0.42 + intensity * 0.14 + zoomRaw * 0.25);
    const bgGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR);
    bgGlow.addColorStop(0, `rgba(140, 42, 36, ${(0.18 + intensity * 0.22).toFixed(3)})`);
    bgGlow.addColorStop(0.45, `rgba(74, 24, 28, ${(0.12 + intensity * 0.1).toFixed(3)})`);
    bgGlow.addColorStop(1, 'rgba(12, 9, 8, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    const R = this.baseRadius * zoomScale;
    const glassR = R * 0.745;

    ctx.save();
    ctx.translate(cx, cy);

    // Subtle intensity halo ring outside housing
    if (intensity > 0.05 && zoomRaw < 0.75) {
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash([4, 7]);
      ctx.arc(0, 0, R * (1.06 + intensity * 0.04), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(223, 178, 93, ${Math.min(0.65, 0.12 + intensity * 0.45).toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    }

    // Outer metallic barrel ring
    if (R < Math.max(w, h) * 1.9) {
      const barrelGrad = ctx.createLinearGradient(-R, -R, R, R);
      barrelGrad.addColorStop(0, '#26211d');
      barrelGrad.addColorStop(0.5, '#171412');
      barrelGrad.addColorStop(1, '#0e0c0b');

      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fillStyle = barrelGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 244, 224, 0.18)';
      ctx.lineWidth = Math.max(1.2, 1.5 * Math.min(zoomScale, 2.5));
      ctx.stroke();

      // Rotating calibrated tick ring & focal numerals
      ctx.save();
      ctx.rotate(dialAngleRad);

      for (let i = 0; i < 72; i++) {
        const a = (i * 5 * Math.PI) / 180;
        const major = i % 6 === 0;
        const rIn = R * (major ? 0.90 : 0.925);
        const rOut = R * 0.962;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.strokeStyle = major ? 'rgba(255, 240, 220, 0.6)' : 'rgba(255, 240, 220, 0.25)';
        ctx.lineWidth = major ? 1.5 : 0.9;
        ctx.stroke();
      }

      const fontPx = Math.max(9, Math.min(28, R * 0.056));
      ctx.font = `600 ${fontPx.toFixed(1)}px Montserrat, sans-serif`;
      ctx.fillStyle = 'rgba(244, 236, 225, 0.78)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const mark of this.focalMarks) {
        ctx.save();
        ctx.rotate((mark.deg * Math.PI) / 180);
        ctx.fillText(mark.label, 0, -R * 0.835);
        ctx.restore();
      }
      ctx.restore();
    }

    // Optical glass interior cavity + clipped 8 tangent shutter blades
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, glassR, 0, Math.PI * 2);
    ctx.clip();

    const cavityGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, glassR);
    cavityGrad.addColorStop(0, '#020102');
    cavityGrad.addColorStop(0.7, '#090507');
    cavityGrad.addColorStop(1, '#261114');
    ctx.fillStyle = cavityGrad;
    ctx.fillRect(-glassR, -glassR, glassR * 2, glassR * 2);

    const holeR = glassR * holeFrac;
    const step = (Math.PI * 2) / 8;
    const outerReach = glassR * 1.85;

    const bladeGrad = ctx.createLinearGradient(-glassR, -glassR, glassR, glassR);
    bladeGrad.addColorStop(0, '#f7f2e8');
    bladeGrad.addColorStop(0.55, '#ede6da');
    bladeGrad.addColorStop(1, '#dfd5c6');

    ctx.fillStyle = bladeGrad;
    ctx.strokeStyle = '#9e2f24';
    ctx.lineWidth = Math.max(1.3, Math.min(2.6, 1.45 * Math.sqrt(zoomScale)));
    ctx.lineJoin = 'round';

    for (let i = 0; i < 8; i++) {
      const aPrev = (i - 1) * step + spinRad;
      const aCurr = i * step + spinRad;
      const aNext = (i + 1) * step + spinRad;

      const vx = holeR * Math.cos(aCurr);
      const vy = holeR * Math.sin(aCurr);

      const fDx = holeR * Math.cos(aNext) - vx;
      const fDy = holeR * Math.sin(aNext) - vy;
      const fLen = Math.hypot(fDx, fDy) || 1;
      const e1x = vx + (fDx / fLen) * outerReach;
      const e1y = vy + (fDy / fLen) * outerReach;

      const bDx = vx - holeR * Math.cos(aPrev);
      const bDy = vy - holeR * Math.sin(aPrev);
      const bLen = Math.hypot(bDx, bDy) || 1;
      const e2x = vx + (bDx / bLen) * outerReach;
      const e2y = vy + (bDy / bLen) * outerReach;

      const midA = Math.atan2(e1y + e2y, e1x + e2x);
      const ocx = Math.cos(midA) * outerReach * 1.25;
      const ocy = Math.sin(midA) * outerReach * 1.25;

      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.lineTo(e1x, e1y);
      ctx.lineTo(ocx, ocy);
      ctx.lineTo(e2x, e2y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore(); // end glass clip

    // Inner brass bezel ring
    ctx.beginPath();
    ctx.arc(0, 0, glassR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(223, 178, 93, 0.34)';
    ctx.lineWidth = Math.max(1.2, 1.5 * Math.min(zoomScale, 2.5));
    ctx.stroke();

    ctx.restore(); // end translate(cx, cy)

    // Smooth pure cinema blackout (zero text)
    if (blackoutAlpha > 0.002) {
      ctx.fillStyle = `rgba(4, 3, 4, ${blackoutAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
