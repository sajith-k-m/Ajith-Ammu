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
import { FilmStripGalleryComponent, FilmFrameItem } from '../../components/film-strip-gallery/film-strip-gallery.component';

@Component({
  selector: 'app-photos-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, LottieVolumeIconComponent, FilmStripGalleryComponent],
  template: `
    <div class="photos-page-shell">
      <!-- Minimal Crisp Top Bar -->
      <header #lensTopbar class="lens-topbar">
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
            data-audio-toggle
            [class.playing]="audioService.isAudioOn()"
            [class.is-muted]="audioService.isMuted()"
            (click)="audioService.toggleMute()"
            [attr.aria-label]="audioService.isMuted() ? 'Unmute background music' : 'Mute background music'"
          >
            <app-lottie-volume-icon
              [muted]="audioService.isMuted()"
              [size]="16"
            />
            <span>{{ audioService.isMuted() ? 'Unmute' : 'Mute' }}</span>
          </button>
        </div>
      </header>

      <!-- 1. Reversible Sticky Camera Lens Runway (y = 0 -> 1000px) -->
      <section #lensRunway class="lens-cinema-runway" aria-label="Camera Lens Scroll Experience">
        <div #lensStickyStage class="lens-sticky-stage">
          <!-- Full-Viewport Retina Canvas -->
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
                and scroll back up anytime to travel back out.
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
        </div>
      </section>

      <!-- 2. Obsidian Black Backdrop with Monumental Background Typography (visible as lens blacks out) -->
      <div #obsidianStage class="obsidian-statement-stage" aria-hidden="true">
        <div #obsidianTypeStack class="obsidian-type-stack">
          <div class="obsidian-line">TIMELESS</div>
          <div class="obsidian-line">MOMENTS</div>
          <div class="obsidian-line">REQUIRE</div>
          <div class="obsidian-line">QUIET</div>
          <div class="obsidian-line accent">FRAMES</div>
        </div>
        <div class="obsidian-scroll-hint">
          <span class="hint-dot"></span>
          <span>SCROLL TO DEVELOP CREAM ARCHIVE</span>
        </div>
      </div>

      <!-- 3. Pure-GPU Rising Curved Cream Sheet (#efe6d8) — Zero clip-path rasterization -->
      <div #creamPolygonCurtain class="cream-curtain-sheet" aria-hidden="true">
        <svg viewBox="0 0 1440 110" preserveAspectRatio="none" class="cream-curtain-arc">
          <path d="M0,110 C420,8 1020,8 1440,110 L1440,112 L0,112 Z" fill="#efe6d8" />
        </svg>
      </div>

      <!-- Spacer allowing clean black-statement pause before cream cards glide up into view -->
      <div class="obsidian-runway-spacer" aria-hidden="true"></div>

      <!-- 4. Editorial Cream Photo Gallery (3D Undulating 35mm Film Strip with Color-to-B&W Scroll Physics) -->
      <section
        #creamGalleryStage
        class="cream-gallery-stage"
        aria-label="Curated Wedding Film Strip Gallery"
      >
        <div class="cream-sticky-viewport">
          <div class="editorial-cream-hero">
            <h2 class="cream-display-headline">
              <span class="line-top">BIG LOVE.</span>
              <span class="line-bottom">
                <span class="cream-eye-mark" aria-hidden="true">
                  <svg viewBox="0 0 64 38">
                    <path d="M4,19 Q32,0 60,19 Q32,38 4,19 Z" fill="none" stroke="currentColor" stroke-width="4" />
                    <circle cx="32" cy="19" r="8.5" fill="currentColor" />
                  </svg>
                </span>
                <span>QUIET FRAMES.</span>
              </span>
            </h2>
          </div>

          <app-film-strip-gallery
            [frames]="photos()"
            [lightboxPaused]="!!activePhoto()"
            (frameClicked)="openLightbox($event)"
            (jumpToFrame)="scrollToFilmFrame($event)"
            (videoPlaybackChange)="onVideoPlaybackChange($event)"
          />

          <div class="cream-footer-actions">
            <button type="button" class="replay-lens-btn" (click)="replayLensIntro()">
              <span>&uarr; Back to Lens</span>
            </button>
            <a routerLink="/" class="return-home-btn">
              <span>&larr; Wedding Invitation</span>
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
              <span class="lb-chapter">{{ activePhoto()?.chapter }} &bull; {{ activePhoto()?.isoSpec }}</span>
              <h3 class="lb-title">{{ activePhoto()?.title }}</h3>
              <p class="lb-sub">{{ activePhoto()?.subtitle }}</p>
            </div>

            <div class="lightbox-stage">
              @if (activePhoto()?.videoSrc) {
                <video
                  [src]="activePhoto()?.videoSrc"
                  [poster]="activePhoto()?.src"
                  controls
                  autoplay
                  loop
                  playsinline
                  class="lb-image"
                ></video>
              } @else {
                <img
                  [src]="activePhoto()?.customImgUrl || activePhoto()?.src"
                  [alt]="activePhoto()?.title"
                  class="lb-image"
                />
              }
            </div>

            <div class="lightbox-controls">
              <button type="button" class="lb-nav-btn" (click)="stepLightbox(-1)">&larr; Prev</button>

              @if (!activePhoto()?.videoSrc) {
                <label class="lb-upload-btn">
                  <input type="file" accept="image/*" (change)="onPhotoFileSelected($event)" hidden />
                  <span>Replace Photo</span>
                </label>

                @if (activePhoto()?.customImgUrl) {
                  <button type="button" class="lb-clear-btn" (click)="clearCustomPhoto()">Reset Original</button>
                }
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

    /* Crisp Translucent Topbar */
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
      transition: background-color 0.35s ease, border-color 0.35s ease, color 0.35s ease;

      &.cream-mode {
        background: rgba(244, 236, 224, 0.92);
        border-color: rgba(20, 17, 15, 0.16);
        box-shadow: 0 12px 32px rgba(20, 17, 15, 0.08);

        .back-invite-btn {
          color: #14110f;
          border-color: rgba(20, 17, 15, 0.22);

          &:hover {
            background: rgba(164, 58, 42, 0.1);
            border-color: rgba(164, 58, 42, 0.55);
          }
        }

        .topbar-brand .topbar-title {
          color: #14110f;
        }

        .lens-telemetry-hud {
          color: rgba(20, 17, 15, 0.78);

          .hud-chip {
            background: rgba(20, 17, 15, 0.06);
            border-color: rgba(20, 17, 15, 0.12);
            color: #14110f;

            &.fstop {
              color: #9e2f24;
            }
          }

          .intensity-pill .int-label {
            color: rgba(20, 17, 15, 0.55);
          }

          .intensity-pill .int-track {
            background: rgba(20, 17, 15, 0.12);
          }

          .topbar-mute-btn {
            background: rgba(20, 17, 15, 0.08);
            border-color: rgba(20, 17, 15, 0.24);
            color: #14110f;

            app-lottie-volume-icon {
              filter: brightness(0.14);
            }

            &.is-muted {
              background: rgba(20, 17, 15, 0.06);
              border-color: rgba(20, 17, 15, 0.22);
              color: #14110f;
            }

            &:hover {
              background: #14110f;
              color: #efe6d8;

              app-lottie-volume-icon {
                filter: brightness(1.4);
              }
            }
          }
        }
      }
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
      .lens-topbar {
        padding: 8px 12px;
        gap: 6px;
        width: calc(100vw - 20px);

        &.cream-mode .lens-telemetry-hud .hud-chip {
          display: none;
        }
      }
      .back-invite-btn {
        font-size: 10.5px;
        padding: 5px 9px;
        gap: 5px;
      }
      .topbar-brand .topbar-title {
        display: none;
      }
      .lens-telemetry-hud {
        gap: 6px;

        .intensity-pill {
          display: none;
        }
        .hud-chip {
          padding: 3px 6px;
          font-size: 10px;
        }
        .topbar-mute-btn {
          padding: 4px 8px 4px 6px;
          font-size: 10px;
          gap: 4px;
        }
      }
    }

    /* Sticky Runway: total travel = 1000px */
    .lens-cinema-runway {
      position: relative;
      width: 100%;
      height: calc(100vh + 1000px);
      height: calc(100dvh + 1000px);
      z-index: 40;
      pointer-events: none;
    }

    .lens-sticky-stage {
      position: sticky;
      top: 0;
      width: 100%;
      height: 100vh;
      height: 100dvh;
      background: #120e0d;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 1;
      will-change: opacity;
      pointer-events: none;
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

    /* 2. Obsidian Black Statement Backdrop (revealed smoothly as lens blacks out) */
    .obsidian-statement-stage {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      background: #060506;
      z-index: 15;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: clamp(72px, 10vh, 110px) clamp(24px, 7vw, 120px) 48px;
      overflow: hidden;
      pointer-events: none;
      visibility: hidden;
      opacity: 0;
      will-change: opacity;
    }

    .obsidian-type-stack {
      display: flex;
      flex-direction: column;
      gap: 0.02em;
      user-select: none;
      will-change: transform, opacity;
    }

    .obsidian-line {
      font-family: var(--font-sans);
      font-size: clamp(44px, 10.4vw, 128px);
      font-weight: 900;
      line-height: 0.88;
      letter-spacing: -0.04em;
      text-transform: uppercase;
      color: rgba(239, 230, 216, 0.17);

      &.accent {
        color: rgba(223, 178, 93, 0.34);
      }
    }

    .obsidian-scroll-hint {
      position: absolute;
      bottom: clamp(28px, 5vh, 48px);
      left: clamp(24px, 7vw, 120px);
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.2em;
      color: rgba(239, 230, 216, 0.68);
      text-transform: uppercase;

      .hint-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #d95a42;
        box-shadow: 0 0 10px rgba(217, 90, 66, 0.8);
        animation: pulseBeacon 1.6s ease-in-out infinite;
      }
    }

    /* 3. Pure-GPU Rising Curved Cream Curtain Sheet (zero clip-path!) */
    .cream-curtain-sheet {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 112vh;
      height: 112dvh;
      background: #efe6d8;
      z-index: 20;
      pointer-events: none;
      visibility: hidden;
      transform: translate3d(0, 114%, 0);
      will-change: transform;

      .cream-curtain-arc {
        position: absolute;
        left: 0;
        right: 0;
        bottom: calc(100% - 2px);
        width: 100%;
        height: clamp(54px, 9vw, 110px);
        display: block;
      }
    }

    /* Sits cleanly right below lens completion so obsidian black shows at y = 1000 before cream sweeps up */
    .obsidian-runway-spacer {
      width: 100%;
      height: 410px;
      margin-top: -100vh;
      margin-top: -100dvh;
      pointer-events: none;
    }

    /* 4. Editorial Cream Photo Gallery Runway (Sticky 3D Film Strip Showcase) */
    .cream-gallery-stage {
      position: relative;
      width: 100%;
      height: calc(100vh + 4080px);
      height: calc(100dvh + 4080px);
      background: #efe6d8;
      z-index: 25;
      color: #14110f;
      opacity: 0;
      transform: translate3d(0, 36px, 0);
      will-change: transform, opacity;
      contain: layout style;
    }

    .cream-sticky-viewport {
      position: sticky;
      top: 0;
      width: 100%;
      height: 100vh;
      height: 100dvh;
      padding: clamp(78px, 10.5vh, 102px) clamp(16px, 4vw, 48px) clamp(12px, 2.2vh, 22px);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      overflow: hidden;
    }

    .editorial-cream-hero {
      width: min(1220px, 100%);
      padding-bottom: clamp(10px, 1.4vw, 16px);
      border-bottom: 1px solid rgba(35, 86, 116, 0.25);
    }

    .cream-display-headline {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 6px clamp(12px, 2vw, 24px);
      margin: 0;
      font-family: var(--font-sans);
      font-size: clamp(24px, 4.2vw, 52px);
      font-weight: 900;
      line-height: 0.94;
      letter-spacing: -0.03em;
      text-transform: uppercase;
      color: #110e0c;

      .line-bottom {
        display: inline-flex;
        align-items: center;
        gap: clamp(8px, 1.5vw, 18px);
      }

      .cream-eye-mark {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: clamp(28px, 3.8vw, 48px);
        color: #2f6c88;
        flex-shrink: 0;

        svg {
          width: 100%;
          height: auto;
          display: block;
        }
      }
    }

    .cream-footer-actions {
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
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
      transition: transform 0.25s ease, background-color 0.25s ease, border-color 0.25s ease;
    }

    .replay-lens-btn {
      background: transparent;
      border: 1.5px solid rgba(20, 17, 15, 0.34);
      color: #14110f;

      &:hover {
        transform: translateY(-2px);
        background: rgba(20, 17, 15, 0.08);
      }
    }

    .return-home-btn {
      background: #14110f;
      border: 1.5px solid #14110f;
      color: #efe6d8;

      &:hover {
        transform: translateY(-2px);
        background: #9e2f24;
        border-color: #9e2f24;
      }
    }

    @media (max-width: 720px) {
      .cream-sticky-viewport {
        padding: 68px 14px 16px;
        justify-content: space-evenly;
      }

      .editorial-cream-hero {
        padding-bottom: 10px;
      }

      .cream-display-headline {
        font-size: clamp(24px, 6.8vw, 32px);
        gap: 4px 10px;
      }

      .cream-footer-actions {
        width: min(360px, 100%);
        flex-wrap: nowrap;
        gap: 10px;
        padding-top: 4px;
      }

      .replay-lens-btn,
      .return-home-btn {
        flex: 1;
        padding: 10px 10px;
        font-size: 10px;
        letter-spacing: 0.1em;
        white-space: nowrap;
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

  @ViewChild('lensTopbar') private topbarRef?: ElementRef<HTMLElement>;
  @ViewChild('lensRunway') private runwayRef?: ElementRef<HTMLElement>;
  @ViewChild('lensStickyStage') private stickyStageRef?: ElementRef<HTMLElement>;
  @ViewChild('lensCanvas') private canvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('lensAnchor') private anchorRef?: ElementRef<HTMLElement>;
  @ViewChild('leftEditorial') private leftColRef?: ElementRef<HTMLElement>;
  @ViewChild('rightEditorial') private rightColRef?: ElementRef<HTMLElement>;
  @ViewChild('obsidianStage') private obsidianStageRef?: ElementRef<HTMLElement>;
  @ViewChild('obsidianTypeStack') private obsidianTypeRef?: ElementRef<HTMLElement>;
  @ViewChild('creamPolygonCurtain') private creamCurtainRef?: ElementRef<HTMLElement>;
  @ViewChild('creamGalleryStage') private creamGalleryRef?: ElementRef<HTMLElement>;
  @ViewChild('hudFocal') private hudFocalRef?: ElementRef<HTMLElement>;
  @ViewChild('hudAperture') private hudApertureRef?: ElementRef<HTMLElement>;
  @ViewChild('hudIntensityFill') private hudIntensityFillRef?: ElementRef<HTMLElement>;
  @ViewChild(FilmStripGalleryComponent) private filmGallery?: FilmStripGalleryComponent;

  readonly photos = signal<FilmFrameItem[]>([
    { id: 1, src: 'assets/images/gallery/frame-3.webp', title: 'Together Forever', subtitle: 'Ajith & Ammu • Engagement Celebration', chapter: 'Chapter I', tag: 'FRAME 35', isoSpec: 'ISO 400 • F/2.8 • 1/250', focusY: 0.28 },
    { id: 2, src: 'assets/images/gallery/frame-1.webp', title: 'The Sacred Promise', subtitle: 'Exchanging rings & endless smiles', chapter: 'Chapter II', tag: 'FRAME 36', isoSpec: 'ISO 400 • F/1.8 • 1/500', focusY: 0.22 },
    { id: 3, src: 'assets/videos/reel-1-poster.webp', videoSrc: 'assets/videos/reel-1.mp4', title: 'The Engagement Reel', subtitle: 'Engagement highlights • auto-looping reel', chapter: 'Reel I', tag: 'REEL 37', isoSpec: 'REEL • 33S • AUTO-AUDIO', focusY: 0.35 },
    { id: 4, src: 'assets/images/gallery/frame-6.webp', title: 'Quiet Glances', subtitle: 'Intimate moments filled with warmth', chapter: 'Chapter III', tag: 'FRAME 38', isoSpec: 'ISO 400 • F/2.0 • 1/320', focusY: 0.24 },
    { id: 5, src: 'assets/images/gallery/frame-2.webp', title: 'Engaged In Grace', subtitle: 'Two rings engraved with our names', chapter: 'Chapter IV', tag: 'FRAME 39', isoSpec: 'ISO 400 • F/2.8 • 1/400', focusY: 0.36 },
    { id: 6, src: 'assets/images/gallery/frame-5.webp', title: 'Hand In Hand', subtitle: 'Walking together into our forever', chapter: 'Chapter V', tag: 'FRAME 40', isoSpec: 'ISO 400 • F/4.0 • 1/500', focusY: 0.24 },
    { id: 7, src: 'assets/videos/reel-2-poster.webp', videoSrc: 'assets/videos/reel-2.mp4', title: 'Us, Endlessly ❤️', subtitle: 'Cherished highlight • auto-looping reel', chapter: 'Reel II', tag: 'REEL 41', isoSpec: 'REEL • 41S • AUTO-AUDIO', focusY: 0.35 },
    { id: 8, src: 'assets/images/gallery/frame-4.webp', title: 'One Eternal Circle', subtitle: 'Bound together in love & devotion', chapter: 'Chapter VI', tag: 'FRAME 42', isoSpec: 'ISO 400 • F/2.2 • 1/640', focusY: 0.45 },
    { id: 9, src: 'assets/images/gallery/frame-7.webp', title: 'Warmth & Smiles', subtitle: 'Cherished closeness before the big day', chapter: 'Chapter VII', tag: 'FRAME 43', isoSpec: 'ISO 400 • F/2.0 • 1/320', focusY: 0.34 }
  ]);

  readonly activePhoto = signal<FilmFrameItem | null>(null);
  private stripVideoPlaying = false;

  private rafId: number | null = null;
  private scrollUnlisten: (() => void) | null = null;
  private wheelUnlisten: (() => void) | null = null;
  private resizeUnlisten: (() => void) | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private ctx: CanvasRenderingContext2D | null = null;
  private vw = 1280;
  private vh = 800;
  private dpr = 1;
  private anchorCx = 640;
  private anchorCy = 400;
  private baseRadius = 180;

  // Runway scroll travel distances in pixels
  private readonly TOTAL_TRAVEL = 1000;
  private readonly AUTO_THRESHOLD_P = 0.36; // ~360px down triggers smooth auto-completion
  private readonly CREAM_START_Y = 1010;
  private readonly CREAM_END_Y = 1410;
  private readonly FILM_ENTRY_TRAVEL = 480; // Scroll runway (1410 -> 1890) unreeling film in from right side
  private readonly FILM_TRAVEL = 3600; // Vertical scroll budget for scrubbing frames 01 -> 09 (1890 -> 5490)
  private readonly CREAM_FWD_THRESHOLD = 0.22; // ~1098px smoothly completes cream gallery
  private readonly CREAM_REV_THRESHOLD = 0.78; // scrolling back up reverses cleanly to black

  private currentP = 0;
  private targetScrollP = 0;
  private currentCreamP = 0;
  private targetCreamP = 0;
  private targetIntensity = 0;
  private smoothedIntensity = 0;
  private signedVelocity = 0;
  private lastScrollY = 0;
  private lastTime = 0;

  // Auto-zoom forward state: triggers only when crossing downward; completely reversible on scroll back!
  private autoArmed = true;
  private isAutoAnimating = false;
  private autoStartTime = 0;
  private autoStartP = 0.36;

  // Auto-complete Cream polygon forward & backward so it never gets stuck half-split
  private creamForwardArmed = true;
  private creamReverseArmed = false;
  private creamAutoDir: 'none' | 'forward' | 'reverse' = 'none';
  private creamAutoStartTime = 0;
  private creamAutoStartP = 0;

  private ignoreNextScrollSync = false;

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
    this.audioService.resumeAfterVideoReel();
  }

  onVideoPlaybackChange(isPlaying: boolean): void {
    this.stripVideoPlaying = isPlaying;
    this.syncAudioWithMedia();
  }

  private syncAudioWithMedia(): void {
    const modalVideoActive = !!this.activePhoto()?.videoSrc;
    if (this.stripVideoPlaying || modalVideoActive) {
      this.audioService.pauseForVideoReel();
    } else {
      this.audioService.resumeAfterVideoReel();
    }
  }

  replayLensIntro(): void {
    if (typeof window === 'undefined') return;
    this.autoArmed = true;
    this.isAutoAnimating = false;
    this.creamAutoDir = 'none';
    this.creamForwardArmed = true;
    this.creamReverseArmed = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openLightbox(photo: FilmFrameItem): void {
    this.activePhoto.set(photo);
    this.syncAudioWithMedia();
  }

  scrollToFilmFrame(index: number): void {
    if (typeof window === 'undefined') return;
    const maxIdx = Math.max(1, this.photos().length - 1);
    const targetY = this.CREAM_END_Y + this.FILM_ENTRY_TRAVEL + (index / maxIdx) * this.FILM_TRAVEL;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  closeLightbox(): void {
    this.activePhoto.set(null);
    this.syncAudioWithMedia();
  }

  stepLightbox(dir: 1 | -1): void {
    const current = this.activePhoto();
    if (!current) return;
    const list = this.photos();
    const idx = list.findIndex((p) => p.id === current.id);
    if (idx < 0) return;
    this.activePhoto.set(list[(idx + dir + list.length) % list.length]);
    this.syncAudioWithMedia();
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
      this.filmGallery?.refreshTextures();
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
    this.filmGallery?.refreshTextures();
  }

  private teardownListeners(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.scrollUnlisten) this.scrollUnlisten();
    if (this.wheelUnlisten) this.wheelUnlisten();
    if (this.resizeUnlisten) this.resizeUnlisten();
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }

  private initLensEngine(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.ctx = canvas.getContext('2d', { alpha: false });
    this.measureCanvas();

    if (prefersReduced) {
      this.currentP = 1;
      this.currentCreamP = 1;
      this.drawAndSyncUI(1, 0, 1);
      if (this.filmGallery) {
        this.filmGallery.revealProgress = 1;
      }
      return;
    }

    this.drawAndSyncUI(0, 0, 0);
    requestAnimationFrame(() => {
      this.measureCanvas();
      this.drawAndSyncUI(this.currentP, this.smoothedIntensity, this.currentCreamP);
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

        const attack = this.targetIntensity > this.smoothedIntensity ? 0.3 : 0.085;
        this.smoothedIntensity += (this.targetIntensity - this.smoothedIntensity) * attack;
        this.targetIntensity *= Math.pow(0.84, dtMs / 16);
        this.signedVelocity *= Math.pow(0.86, dtMs / 16);
        if (this.smoothedIntensity < 0.002) this.smoothedIntensity = 0;
        if (Math.abs(this.signedVelocity) < 0.02) this.signedVelocity = 0;

        if (this.isAutoAnimating) {
          // ~1.05s crisp forward auto-zoom -> pure blackout -> obsidian statement reveal
          const elapsed = now - this.autoStartTime;
          const t = Math.min(1, elapsed / 1050);
          const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

          this.currentP = this.autoStartP + (1 - this.autoStartP) * eased;
          this.smoothedIntensity = Math.max(this.smoothedIntensity, Math.sin(t * Math.PI) * 0.7);

          if (t >= 1) {
            this.isAutoAnimating = false;
            this.currentP = 1;
            this.targetScrollP = 1;
            // Sync scrollY cleanly to obsidian statement start (1000px) so scrolling further triggers cream reveal
            if (window.scrollY < this.TOTAL_TRAVEL) {
              this.ignoreNextScrollSync = true;
              window.scrollTo({ top: this.TOTAL_TRAVEL, behavior: 'instant' as ScrollBehavior });
              this.lastScrollY = this.TOTAL_TRAVEL;
            }
          }
        } else {
          const lerpAlpha = 1 - Math.pow(1 - 0.22, dtMs / 16);
          const diff = this.targetScrollP - this.currentP;
          this.currentP = Math.abs(diff) < 0.0004 ? this.targetScrollP : this.currentP + diff * lerpAlpha;
        }

        // Cream curtain threshold auto-completion (silky 620ms GPU wipe + horizontal film side-spool entrance)
        if (this.creamAutoDir !== 'none') {
          const dur = this.creamAutoDir === 'forward' ? 620 : 520;
          const elapsed = now - this.creamAutoStartTime;
          const t = Math.min(1, elapsed / dur);
          const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          const targetEnd = this.creamAutoDir === 'forward' ? 1 : 0;

          this.currentCreamP = this.creamAutoStartP + (targetEnd - this.creamAutoStartP) * eased;

          if (t >= 1) {
            const finishedDir = this.creamAutoDir;
            this.creamAutoDir = 'none';
            this.currentCreamP = targetEnd;
            this.targetCreamP = targetEnd;
            if (finishedDir === 'forward') {
              this.creamForwardArmed = false;
              this.creamReverseArmed = true;
              if (window.scrollY < this.CREAM_END_Y) {
                this.ignoreNextScrollSync = true;
                window.scrollTo({ top: this.CREAM_END_Y, behavior: 'instant' as ScrollBehavior });
                this.lastScrollY = this.CREAM_END_Y;
              }
            } else {
              this.creamReverseArmed = false;
              this.creamForwardArmed = true;
              if (window.scrollY > this.TOTAL_TRAVEL) {
                this.ignoreNextScrollSync = true;
                window.scrollTo({ top: this.TOTAL_TRAVEL, behavior: 'instant' as ScrollBehavior });
                this.lastScrollY = this.TOTAL_TRAVEL;
              }
            }
          }
        } else {
          const creamAlpha = 1 - Math.pow(1 - 0.24, dtMs / 16);
          const creamDiff = this.targetCreamP - this.currentCreamP;
          this.currentCreamP =
            Math.abs(creamDiff) < 0.0005 ? this.targetCreamP : this.currentCreamP + creamDiff * creamAlpha;
        }

        this.drawAndSyncUI(this.currentP, this.smoothedIntensity, this.currentCreamP);

        const unsettled =
          this.isAutoAnimating ||
          this.creamAutoDir !== 'none' ||
          Math.abs(this.targetScrollP - this.currentP) > 0.0004 ||
          Math.abs(this.targetCreamP - this.currentCreamP) > 0.0003 ||
          this.smoothedIntensity > 0.003 ||
          this.targetIntensity > 0.003 ||
          this.needsRender;
        this.needsRender = false;

        if (unsettled) {
          this.rafId = requestAnimationFrame(tick);
        }
      };

      const onScroll = () => {
        if (this.ignoreNextScrollSync) {
          this.ignoreNextScrollSync = false;
          return;
        }

        const now = performance.now();
        const y = window.scrollY;
        const dt = Math.max(8, now - this.lastTime);
        const dy = y - this.lastScrollY;
        const vel = dy / dt;

        // If user scrolls past the lens runway or sharply upward during auto-zoom, cancel auto-zoom cleanly
        if (y >= this.TOTAL_TRAVEL) {
          this.isAutoAnimating = false;
          this.autoArmed = false;
          this.targetScrollP = 1;
        } else {
          if (this.isAutoAnimating && dy < -18) {
            this.isAutoAnimating = false;
            this.targetScrollP = Math.max(0, Math.min(1, y / this.TOTAL_TRAVEL));
          }

          if (!this.isAutoAnimating) {
            this.targetScrollP = Math.max(0, Math.min(1, y / this.TOTAL_TRAVEL));

            // Re-arm auto-zoom whenever user scrolls back into the early lens opening zone
            if (this.targetScrollP < 0.25) {
              this.autoArmed = true;
            }

            // Trigger forward auto-zoom ONLY when scrolling downward past threshold while armed
            if (this.autoArmed && dy > 0 && this.targetScrollP >= this.AUTO_THRESHOLD_P) {
              this.autoArmed = false;
              this.isAutoAnimating = true;
              this.autoStartTime = now;
              this.autoStartP = this.currentP;
            }
          }
        }

        // Cream threshold auto-completion logic
        if (y >= this.CREAM_END_Y) {
          this.creamAutoDir = 'none';
          this.targetCreamP = 1;
          this.creamForwardArmed = false;
          this.creamReverseArmed = true;
        } else if (y <= this.CREAM_START_Y) {
          this.creamAutoDir = 'none';
          this.targetCreamP = 0;
          this.creamForwardArmed = true;
          this.creamReverseArmed = false;
        } else {
          const rawCream = Math.max(
            0,
            Math.min(1, (y - this.CREAM_START_Y) / (this.CREAM_END_Y - this.CREAM_START_Y))
          );

          // Cancel ongoing auto-direction only on deliberate reversal (avoids touch bounce stalling)
          if (this.creamAutoDir === 'forward' && dy < -48) {
            this.creamAutoDir = 'none';
          } else if (this.creamAutoDir === 'reverse' && dy > 48) {
            this.creamAutoDir = 'none';
          }

          if (this.creamAutoDir === 'none') {
            this.targetCreamP = rawCream;
            if (rawCream < 0.14) this.creamForwardArmed = true;
            if (rawCream > 0.86) this.creamReverseArmed = true;

            if (this.creamForwardArmed && dy > 0 && rawCream >= this.CREAM_FWD_THRESHOLD) {
              this.creamForwardArmed = false;
              this.creamAutoDir = 'forward';
              this.creamAutoStartTime = now;
              this.creamAutoStartP = this.currentCreamP;
            } else if (this.creamReverseArmed && dy < 0 && rawCream <= this.CREAM_REV_THRESHOLD) {
              this.creamReverseArmed = false;
              this.creamAutoDir = 'reverse';
              this.creamAutoStartTime = now;
              this.creamAutoStartP = this.currentCreamP;
            }
          }
        }

        this.targetIntensity = Math.max(this.targetIntensity, Math.min(1.5, Math.abs(vel) * 1.15));
        this.signedVelocity = Math.max(-28, Math.min(28, vel * 14));

        // Drive 3D Film Strip scroll-based horizontal side entry (1410 -> 1890) & frame scrub (1890 -> 4690)
        const entryEndY = this.CREAM_END_Y + this.FILM_ENTRY_TRAVEL;
        const entryP =
          y <= this.CREAM_END_Y ? 0 : Math.max(0, Math.min(1, (y - this.CREAM_END_Y) / this.FILM_ENTRY_TRAVEL));
        const filmP = y <= entryEndY ? 0 : Math.max(0, Math.min(1, (y - entryEndY) / this.FILM_TRAVEL));
        if (this.filmGallery) {
          this.filmGallery.revealProgress = entryP;
          this.filmGallery.progress = filmP;
        }

        this.lastScrollY = y;
        this.needsRender = true;
        ensureLoop();
      };

      const onWheel = (e: WheelEvent) => {
        if (window.scrollY <= this.TOTAL_TRAVEL + 60) {
          const burst = Math.min(1.4, Math.abs(e.deltaY) / 130);
          this.targetIntensity = Math.max(this.targetIntensity, burst);
          ensureLoop();
        }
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
    this.dpr = Math.min(window.devicePixelRatio || 1, this.vw < 768 ? 1.5 : 2);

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

  private drawAndSyncUI(p: number, intensity: number, creamP: number): void {
    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const easeInOut = (v: number) => {
      const t = clamp01(v);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };
    const easeInCubic = (v: number) => {
      const t = clamp01(v);
      return t * t * t;
    };

    // Fade sticky lens stage smoothly between p = 0.88 -> 1.00 right into obsidian statement backdrop!
    const stageFadeOut = easeInOut((p - 0.88) / 0.12);
    const stageEl = this.stickyStageRef?.nativeElement;
    if (stageEl) {
      const op = 1 - stageFadeOut;
      stageEl.style.opacity = op.toFixed(3);
      stageEl.style.visibility = op <= 0.005 ? 'hidden' : 'visible';
    }

    // 1. Editorial columns part & fade as zoom builds (p = 0.14 -> 0.38)
    const textFadeT = easeInOut((p - 0.14) / 0.24);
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

    // 2. Skip expensive canvas redraw while stage is completely faded out
    if (stageFadeOut < 0.995) {
      const zoomRaw = clamp01((p - 0.16) / 0.62);
      const zoomExp = Math.pow(17.5, zoomRaw * 0.72 + easeInCubic(zoomRaw) * 0.28);
      const zoomScale = zoomExp * (1 + intensity * 0.12 * (0.25 + zoomRaw));

      const stopDownT = easeInOut(p / 0.34);
      const diveOpenT = easeInOut((p - 0.44) / 0.34);
      const holeFrac = Math.max(0.08, 0.48 - stopDownT * 0.36 + diveOpenT * 0.18 - intensity * 0.03);
      const spinRad = p * 1.15 - this.signedVelocity * 0.012;
      const dialAngleRad = -(p * 3.1) - this.signedVelocity * 0.016;

      const centerShiftT = easeInOut((p - 0.18) / 0.26);
      const cx = this.anchorCx + (this.vw / 2 - this.anchorCx) * centerShiftT;
      const cy = this.anchorCy + (this.vh / 2 - this.anchorCy) * centerShiftT;

      // Pure blackout hits 1.0 across p = 0.66 -> 0.86 (before stageFadeOut lifts at 0.88)
      const blackoutAlpha = easeInOut((p - 0.66) / 0.20);

      this.renderLensCanvas(cx, cy, zoomScale, dialAngleRad, holeFrac, spinRad, intensity, zoomRaw, blackoutAlpha);
    }

    // 3. Obsidian Black Statement Backdrop & Monument-style Faceted Cream Polygon Reveal
    this.syncEditorialCreamReveal(p, creamP);

    // 4. Telemetry HUD & Topbar Cream Mode sync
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

    const topbarEl = this.topbarRef?.nativeElement;
    if (topbarEl) {
      topbarEl.classList.toggle('cream-mode', creamP >= 0.68);
    }
  }

  private syncEditorialCreamReveal(lensP: number, creamP: number): void {
    const obsidianEl = this.obsidianStageRef?.nativeElement;
    const typeEl = this.obsidianTypeRef?.nativeElement;
    const curtainEl = this.creamCurtainRef?.nativeElement;
    const galleryEl = this.creamGalleryRef?.nativeElement;

    const easeInOut = (v: number) => {
      const t = Math.max(0, Math.min(1, v));
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    const curtainT = easeInOut(creamP);

    // Show obsidian backdrop behind the lens fadeout (lensP > 0.72) until cream covers 100%
    if (obsidianEl) {
      const visible = lensP > 0.72 && creamP < 0.992;
      const fadeIn = Math.max(0, Math.min(1, (lensP - 0.72) / 0.24));
      obsidianEl.style.visibility = visible ? 'visible' : 'hidden';
      obsidianEl.style.opacity = (fadeIn * (1 - curtainT * 0.15)).toFixed(3);
    }

    if (typeEl) {
      const liftY = (-curtainT * 52).toFixed(1);
      typeEl.style.transform = `translate3d(0, ${liftY}px, 0)`;
      typeEl.style.opacity = (1 - curtainT * 0.45).toFixed(3);
    }

    // Pure-GPU translate3d sweep from +114% (below fold) to -6% (cleanly clears topbar arc!)
    if (curtainEl) {
      const activeCurtain = creamP > 0.001 && creamP < 0.992;
      curtainEl.style.visibility = activeCurtain ? 'visible' : 'hidden';
      if (activeCurtain) {
        const yPct = 114 - curtainT * 120;
        curtainEl.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
      }
    }

    // Pure-GPU gallery entrance (no clip-path, no forced reflow)
    if (galleryEl) {
      const galT = easeInOut((creamP - 0.25) / 0.70);
      galleryEl.style.pointerEvents = creamP > 0.55 ? 'auto' : 'none';
      galleryEl.style.opacity = galT.toFixed(3);
      galleryEl.style.transform = `translate3d(0, ${((1 - galT) * 28).toFixed(1)}px, 0)`;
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

    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, glassR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(223, 178, 93, 0.34)';
    ctx.lineWidth = Math.max(1.2, 1.5 * Math.min(zoomScale, 2.5));
    ctx.stroke();

    ctx.restore();

    if (blackoutAlpha > 0.002) {
      ctx.fillStyle = `rgba(4, 3, 4, ${blackoutAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
