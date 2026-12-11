import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  inject,
  signal,
  ChangeDetectionStrategy,
  ViewChild,
  ViewChildren,
  QueryList,
  ElementRef,
  NgZone
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface GalleryPhoto {
  id: number;
  title: string;
  subtitle: string;
  chapter: string;
  placeholderTag: string;
  aspect: 'portrait' | 'landscape' | 'square';
  customImgUrl?: string;
}

@Component({
  selector: 'app-photos-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="photos-page-shell">
      <!-- Subtle Floating Darkroom Top Bar -->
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

        <div class="lens-telemetry-hud" aria-hidden="true">
          <span #hudFocal class="hud-chip">35MM</span>
          <span #hudAperture class="hud-chip fstop">f/2.8</span>
          <div class="intensity-pill" title="Scroll Intensity">
            <span class="int-label">INT</span>
            <div class="int-track">
              <div #hudIntensityFill class="int-fill"></div>
            </div>
          </div>
        </div>
      </header>

      <!-- Sticky Cinema Runway: Camera Aperture -> Exponential Zoom-In -> Smooth Blackout -->
      <section #lensRunway class="lens-cinema-runway" aria-label="Camera Lens Scroll Experience">
        <div class="lens-sticky-stage">
          <!-- Dark Studio Film Grain & Ambient Radial Glow -->
          <div class="darkroom-grain-layer" aria-hidden="true"></div>
          <div #opticalGlowLayer class="optical-intensity-glow" aria-hidden="true"></div>

          <!-- Editorial Flanking Columns + Centered Optical Barrel -->
          <div class="lens-stage-grid">
            <!-- Left Editorial Column -->
            <div #leftEditorial class="lens-col-left">
              <span class="media-eyebrow">03 &mdash; THROUGH THE LENS</span>
              <h1 class="media-headline">
                Pictures, or it<br />didn&rsquo;t happen.
              </h1>
              <p class="media-subcopy">
                Every glance held a promise, every moment framed in 35mm glass.
                Scroll steadily &mdash; or sweep fast &mdash; to spin the focus barrel,
                dive straight through the aperture, and step inside our gallery.
              </p>

              <div class="scroll-cue-row">
                <span class="cue-dot"></span>
                <span class="cue-text">SCROLL &amp; USE SCROLL INTENSITY TO ENTER THE LENS</span>
              </div>
            </div>

            <!-- Center Camera Lens Assembly (Zooms straight to dead-center into blackout) -->
            <div class="lens-col-center">
              <div #lensZoomGroup class="lens-zoom-group">
                <!-- Radial Optical Speed Ring driven dynamically by Scroll Intensity -->
                <div #speedRing class="optical-speed-halo" aria-hidden="true"></div>

                <svg
                  viewBox="-225 -225 450 450"
                  class="cinema-lens-svg"
                  role="img"
                  aria-label="Interactive scroll-controlled camera aperture lens"
                >
                  <defs>
                    <clipPath id="apertureGlassClip">
                      <circle cx="0" cy="0" r="158" />
                    </clipPath>

                    <radialGradient id="opticalCavityGrad" cx="50%" cy="50%" r="55%">
                      <stop offset="0%" stop-color="#020102" />
                      <stop offset="68%" stop-color="#0b0608" />
                      <stop offset="90%" stop-color="#221114" />
                      <stop offset="100%" stop-color="#3a1919" />
                    </radialGradient>

                    <linearGradient id="bladeIvoryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#f7f2e8" />
                      <stop offset="55%" stop-color="#ede6da" />
                      <stop offset="100%" stop-color="#dfd5c6" />
                    </linearGradient>

                    <linearGradient id="barrelMetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stop-color="#26211d" />
                      <stop offset="50%" stop-color="#171412" />
                      <stop offset="100%" stop-color="#0f0d0c" />
                    </linearGradient>
                  </defs>

                  <!-- Outer Lens Housing Ring -->
                  <circle
                    cx="0"
                    cy="0"
                    r="212"
                    fill="url(#barrelMetalGrad)"
                    stroke="rgba(255, 244, 224, 0.16)"
                    stroke-width="1.5"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="166"
                    fill="none"
                    stroke="rgba(223, 178, 93, 0.22)"
                    stroke-width="1"
                  />

                  <!-- Rotating Calibrated Focus & Focal-Length Dial Ring -->
                  <g #dialRing class="lens-dial-ring">
                    @for (tick of dialTicks; track tick.deg) {
                      <line
                        [attr.x1]="tick.x1"
                        [attr.y1]="tick.y1"
                        [attr.x2]="tick.x2"
                        [attr.y2]="tick.y2"
                        [attr.stroke]="tick.major ? 'rgba(255, 240, 220, 0.58)' : 'rgba(255, 240, 220, 0.24)'"
                        [attr.stroke-width]="tick.major ? 1.5 : 0.9"
                      />
                    }

                    @for (mark of focalMarks; track mark.label) {
                      <text
                        [attr.transform]="'rotate(' + mark.deg + ') translate(0, -176)'"
                        text-anchor="middle"
                        dominant-baseline="middle"
                        class="dial-focal-text"
                      >
                        {{ mark.label }}
                      </text>
                    }
                  </g>

                  <!-- Deep Dark Optical Interior Cavity -->
                  <circle cx="0" cy="0" r="158" fill="url(#opticalCavityGrad)" />

                  <!-- Clipped 8-Blade Mechanical Iris Shutter (exact non-overlapping tangent segments) -->
                  <g clip-path="url(#apertureGlassClip)">
                    @for (idx of bladeIndices; track idx) {
                      <polygon
                        #irisBladePoly
                        points="0,0 160,0 160,160"
                        fill="url(#bladeIvoryGrad)"
                        stroke="#9e2f24"
                        stroke-width="1.45"
                        stroke-linejoin="round"
                      />
                    }
                  </g>

                  <!-- Subtle Inner Brass Bezel & Anti-Reflective Rim Highlight -->
                  <circle
                    cx="0"
                    cy="0"
                    r="159"
                    fill="none"
                    stroke="rgba(223, 178, 93, 0.28)"
                    stroke-width="1.6"
                  />
                  <path
                    d="M -112,-112 A 158,158 0 0,1 112,-112"
                    fill="none"
                    stroke="rgba(255, 248, 232, 0.16)"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                </svg>
              </div>
            </div>

            <!-- Right Archive Chapters Column -->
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

          <!-- Deep Center Optical Tunnel Ring + Cinema Blackout Veil -->
          <div #blackoutTunnel class="cinema-tunnel-vignette" aria-hidden="true"></div>
          <div #blackoutVeil class="cinema-blackout-veil" aria-hidden="true">
            <span #blackoutHint class="blackout-whisper">ENTERING THE DARKROOM...</span>
          </div>
        </div>
      </section>

      <!-- Darkroom Exhibition Gallery Emerging Out of the Lens Blackout -->
      <section class="darkroom-gallery-stage" aria-label="Curated Wedding Photo Gallery">
        <div class="darkroom-container">
          <div class="gallery-intro-head">
            <span class="gallery-eyebrow">DEVELOPED FROM 35MM FILM</span>
            <h2 class="gallery-title">Our Story in Frames</h2>
            <p class="gallery-sub">
              Tap any photograph frame below to open the full viewer or upload and preview your own cherished photographs.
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
            <button type="button" class="replay-lens-btn" (click)="scrollToLensTop()">
              <span>&uarr; Replay Lens Zoom</span>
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
                  <p>Upload a wedding photograph below to preview it inside this darkroom frame.</p>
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
      background: #120e0d;
      color: #f4ece1;
      font-family: var(--font-sans);
    }

    .photos-page-shell {
      position: relative;
      width: 100%;
      overflow-x: clip;
    }

    /* Top Minimal Bar */
    .lens-topbar {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translate3d(-50%, 0, 0);
      width: min(1160px, calc(100vw - 32px));
      padding: 10px 18px;
      border-radius: 999px;
      background: rgba(18, 13, 12, 0.72);
      backdrop-filter: blur(14px);
      border: 1px solid rgba(255, 240, 220, 0.14);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      z-index: 80;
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
    }

    @media (max-width: 720px) {
      .topbar-brand .topbar-title {
        display: none;
      }
      .lens-telemetry-hud .intensity-pill {
        display: none;
      }
    }

    /* Sticky Camera Aperture Runway */
    .lens-cinema-runway {
      position: relative;
      width: 100%;
      height: 360vh;
      min-height: 2400px;
      background: #120e0d;
    }

    .lens-sticky-stage {
      position: sticky;
      top: 0;
      width: 100%;
      height: 100vh;
      height: 100dvh;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .darkroom-grain-layer {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse 65% 60% at 50% 52%, rgba(92, 30, 34, 0.22) 0%, rgba(18, 14, 13, 0.94) 68%, #0c0908 100%);
      pointer-events: none;
    }

    .optical-intensity-glow {
      position: absolute;
      width: 520px;
      height: 520px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(212, 86, 52, 0.22) 0%, rgba(223, 178, 93, 0.1) 42%, transparent 72%);
      opacity: 0.14;
      transform: translate3d(0, 0, 0) scale(1);
      will-change: transform, opacity;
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
      z-index: 4;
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
      color: rgba(244, 236, 225, 0.68);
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
        color: rgba(244, 236, 225, 0.56);
      }
    }

    @keyframes pulseBeacon {
      0%, 100% { opacity: 0.45; transform: scale(0.9); }
      50% { opacity: 1; transform: scale(1.25); }
    }

    /* Center Camera Lens Barrel */
    .lens-col-center {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 6;
    }

    .lens-zoom-group {
      position: relative;
      width: clamp(270px, 34vw, 410px);
      height: clamp(270px, 34vw, 410px);
      display: flex;
      align-items: center;
      justify-content: center;
      transform: translate3d(0, 0, 0) scale(1);
      transform-origin: center center;
      will-change: transform, opacity;
    }

    .optical-speed-halo {
      position: absolute;
      inset: -14px;
      border-radius: 50%;
      border: 1.5px dashed rgba(223, 178, 93, 0.25);
      opacity: 0.15;
      transform: scale(1);
      will-change: transform, opacity;
      pointer-events: none;
    }

    .cinema-lens-svg {
      width: 100%;
      height: 100%;
      display: block;
      overflow: visible;
      filter: drop-shadow(0 28px 60px rgba(0, 0, 0, 0.65));
    }

    .lens-dial-ring {
      transform-origin: 0px 0px;
      will-change: transform;
    }

    .dial-focal-text {
      font-family: var(--font-sans);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      fill: rgba(244, 236, 225, 0.72);
    }

    .iris-blade-arm {
      transform-origin: 0px 0px;
      will-change: transform;
    }

    /* Right Archive Column */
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
        gap: 28px;
        padding: 78px 20px 24px;
      }

      .lens-col-left {
        align-items: center;
        order: 1;
        gap: 10px;
        margin-bottom: 4px;
      }

      .lens-col-center {
        order: 2;
      }

      .lens-zoom-group {
        width: clamp(220px, 60vw, 290px);
        height: clamp(220px, 60vw, 290px);
      }

      .lens-col-right {
        display: none;
      }
    }

    /* Optical Tunnel + Velvet Cinema Blackout */
    .cinema-tunnel-vignette {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 50%, transparent 18%, rgba(5, 3, 4, 0.55) 55%, #030203 100%);
      opacity: 0;
      pointer-events: none;
      z-index: 12;
      will-change: opacity;
    }

    .cinema-blackout-veil {
      position: absolute;
      inset: 0;
      background: #040304;
      opacity: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      z-index: 20;
      will-change: opacity;
    }

    .blackout-whisper {
      font-family: var(--font-sans);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.28em;
      color: rgba(223, 178, 93, 0.72);
      opacity: 0;
      transform: translate3d(0, 12px, 0);
      will-change: opacity, transform;
    }

    /* Darkroom Gallery Stage Emerging Below Blackout */
    .darkroom-gallery-stage {
      position: relative;
      width: 100%;
      background: linear-gradient(180deg, #040304 0%, #120b0d 16%, #160c0f 100%);
      padding: 118px 24px 110px;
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
        color: rgba(244, 236, 225, 0.68);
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
      background: rgba(28, 17, 20, 0.85);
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
      backdrop-filter: blur(14px);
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

  @ViewChild('lensRunway') private runwayRef?: ElementRef<HTMLElement>;
  @ViewChild('lensZoomGroup') private zoomGroupRef?: ElementRef<HTMLElement>;
  @ViewChild('dialRing') private dialRingRef?: ElementRef<SVGGElement>;
  @ViewChild('leftEditorial') private leftColRef?: ElementRef<HTMLElement>;
  @ViewChild('rightEditorial') private rightColRef?: ElementRef<HTMLElement>;
  @ViewChild('speedRing') private speedRingRef?: ElementRef<HTMLElement>;
  @ViewChild('opticalGlowLayer') private opticalGlowRef?: ElementRef<HTMLElement>;
  @ViewChild('blackoutTunnel') private tunnelRef?: ElementRef<HTMLElement>;
  @ViewChild('blackoutVeil') private blackoutVeilRef?: ElementRef<HTMLElement>;
  @ViewChild('blackoutHint') private blackoutHintRef?: ElementRef<HTMLElement>;
  @ViewChild('hudFocal') private hudFocalRef?: ElementRef<HTMLElement>;
  @ViewChild('hudAperture') private hudApertureRef?: ElementRef<HTMLElement>;
  @ViewChild('hudIntensityFill') private hudIntensityFillRef?: ElementRef<HTMLElement>;
  @ViewChildren('irisBladePoly') private bladePolyRefs?: QueryList<ElementRef<SVGPolygonElement>>;

  readonly bladeIndices = [0, 1, 2, 3, 4, 5, 6, 7];

  readonly dialTicks = Array.from({ length: 72 }, (_, i) => {
    const deg = i * 5;
    const rad = (deg * Math.PI) / 180;
    const major = deg % 30 === 0;
    const rInner = major ? 191 : 196;
    const rOuter = 204;
    return {
      deg,
      major,
      x1: +(Math.cos(rad) * rInner).toFixed(2),
      y1: +(Math.sin(rad) * rInner).toFixed(2),
      x2: +(Math.cos(rad) * rOuter).toFixed(2),
      y2: +(Math.sin(rad) * rOuter).toFixed(2)
    };
  });

  readonly focalMarks = [
    { deg: 0, label: '35' },
    { deg: 60, label: '50' },
    { deg: 120, label: '85' },
    { deg: 180, label: '135' },
    { deg: 240, label: '200' },
    { deg: 300, label: '24' }
  ];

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
  private observer: IntersectionObserver | null = null;
  private isNearLens = true;

  private lastScrollY = 0;
  private lastTime = 0;
  private targetP = 0;
  private currentP = 0;
  private targetIntensity = 0;
  private smoothedIntensity = 0;
  private signedVelocity = 0;
  private lastHudFocal = '';
  private lastHudFstop = '';

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }

  ngAfterViewInit(): void {
    if (typeof window !== 'undefined') {
      this.setupLensPhysics();
    }
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.scrollUnlisten) this.scrollUnlisten();
    if (this.wheelUnlisten) this.wheelUnlisten();
    if (this.observer) this.observer.disconnect();
  }

  scrollToLensTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
    const nextIdx = (idx + dir + list.length) % list.length;
    this.activePhoto.set(list[nextIdx]);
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

  private setupLensPhysics(): void {
    const runway = this.runwayRef?.nativeElement;
    if (!runway) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      this.applyLensState(0.25, 0);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.lastScrollY = window.scrollY;
      this.lastTime = performance.now();

      const scheduleLoop = () => {
        if (this.rafId === null) {
          this.rafId = requestAnimationFrame(stepFrame);
        }
      };

      const stepFrame = () => {
        this.rafId = null;

        const rect = runway.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const travel = Math.max(1, runway.offsetHeight - vh);
        this.targetP = Math.max(0, Math.min(1, -rect.top / travel));

        // Exponential smoothing for silky 60fps scroll & asymmetric spring for intensity
        const diffP = this.targetP - this.currentP;
        this.currentP = Math.abs(diffP) < 0.0003 ? this.targetP : this.currentP + diffP * 0.22;

        const attack = this.targetIntensity > this.smoothedIntensity ? 0.3 : 0.085;
        this.smoothedIntensity += (this.targetIntensity - this.smoothedIntensity) * attack;
        this.targetIntensity *= 0.84;
        this.signedVelocity *= 0.86;

        if (this.smoothedIntensity < 0.002) this.smoothedIntensity = 0;
        if (Math.abs(this.signedVelocity) < 0.02) this.signedVelocity = 0;

        this.applyLensState(this.currentP, this.smoothedIntensity);

        const stillMoving =
          Math.abs(this.targetP - this.currentP) > 0.0003 ||
          this.smoothedIntensity > 0.003 ||
          this.targetIntensity > 0.003;

        if (this.isNearLens && stillMoving) {
          this.rafId = requestAnimationFrame(stepFrame);
        }
      };

      const onScroll = () => {
        const now = performance.now();
        const y = window.scrollY;
        const dt = Math.max(8, now - this.lastTime);
        const dy = y - this.lastScrollY;
        const vel = dy / dt; // px per ms

        const instIntensity = Math.min(1.5, Math.abs(vel) * 1.1);
        this.targetIntensity = Math.max(this.targetIntensity, instIntensity);
        this.signedVelocity = Math.max(-28, Math.min(28, vel * 14));

        this.lastScrollY = y;
        this.lastTime = now;
        scheduleLoop();
      };

      const onWheel = (e: WheelEvent) => {
        const burst = Math.min(1.4, Math.abs(e.deltaY) / 140);
        this.targetIntensity = Math.max(this.targetIntensity, burst);
        scheduleLoop();
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('wheel', onWheel, { passive: true });
      this.scrollUnlisten = () => window.removeEventListener('scroll', onScroll);
      this.wheelUnlisten = () => window.removeEventListener('wheel', onWheel);

      if (typeof IntersectionObserver !== 'undefined') {
        this.observer = new IntersectionObserver(
          (entries) => {
            this.isNearLens = entries.some((e) => e.isIntersecting);
            if (this.isNearLens) scheduleLoop();
          },
          { rootMargin: '250px 0px 250px 0px' }
        );
        this.observer.observe(runway);
      }

      // Apply initial state immediately on open
      scheduleLoop();
    });
  }

  private applyLensState(p: number, intensity: number): void {
    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const easeInOut = (v: number) => {
      const t = clamp01(v);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };
    const easeInQuart = (v: number) => {
      const t = clamp01(v);
      return t * t * t * t;
    };

    // 1. Editorial columns part outward & fade as zoom starts (p = 0.22 -> 0.48)
    const textFadeT = easeInOut((p - 0.22) / 0.26);
    const leftEl = this.leftColRef?.nativeElement;
    const rightEl = this.rightColRef?.nativeElement;
    if (leftEl) {
      leftEl.style.opacity = (1 - textFadeT).toFixed(3);
      leftEl.style.transform = `translate3d(${(-textFadeT * 90).toFixed(1)}px, 0, 0)`;
    }
    if (rightEl) {
      rightEl.style.opacity = (1 - textFadeT).toFixed(3);
      rightEl.style.transform = `translate3d(${(textFadeT * 90).toFixed(1)}px, 0, 0)`;
    }

    // 2. Dial barrel rotation driven by scroll progress + scroll intensity torque
    const dialAngle = -(p * 175) - this.signedVelocity * 0.85;
    const dialEl = this.dialRingRef?.nativeElement;
    if (dialEl) {
      dialEl.setAttribute('transform', `rotate(${dialAngle.toFixed(2)})`);
    }

    // 3. 8-Blade Mechanical Iris: true optical tangent polygon tiling.
    //    Starts wide open (hole r=76px, matching Image 2), stops down smoothly to pinhole (r=14px at p=0.30),
    //    then opens slightly into optical tunnel (r=34px) while scaling 13.5x straight into the black core!
    const stopDownT = easeInOut(p / 0.30);
    const zoomPreOpenT = easeInOut((p - 0.38) / 0.34);
    const holeR = Math.max(8, 76 - stopDownT * 62 + zoomPreOpenT * 24 - intensity * 4);
    const spinRad = (p * 1.15) - (this.signedVelocity * 0.012);
    const step = (Math.PI * 2) / 8;

    const polys = this.bladePolyRefs?.toArray();
    if (polys && polys.length === 8) {
      for (let i = 0; i < 8; i++) {
        const aPrev = (i - 1) * step + spinRad;
        const aCurr = i * step + spinRad;
        const aNext = (i + 1) * step + spinRad;

        const vx = holeR * Math.cos(aCurr);
        const vy = holeR * Math.sin(aCurr);

        const nx = holeR * Math.cos(aNext);
        const ny = holeR * Math.sin(aNext);
        const px = holeR * Math.cos(aPrev);
        const py = holeR * Math.sin(aPrev);

        // Forward tangent ray (V_i -> V_{i+1} out to r=260 past rim)
        const fDx = nx - vx;
        const fDy = ny - vy;
        const fLen = Math.hypot(fDx, fDy) || 1;
        const e1x = vx + (fDx / fLen) * 260;
        const e1y = vy + (fDy / fLen) * 260;

        // Backward tangent ray (V_{i-1} -> V_i continued out to r=260 past rim)
        const bDx = vx - px;
        const bDy = vy - py;
        const bLen = Math.hypot(bDx, bDy) || 1;
        const e2x = vx + (bDx / bLen) * 260;
        const e2y = vy + (bDy / bLen) * 260;

        // Outer corner past the circular clip to guarantee zero outer gaps
        const midAngle = Math.atan2(e1y + e2y, e1x + e2x);
        const ocx = Math.cos(midAngle) * 320;
        const ocy = Math.sin(midAngle) * 320;

        polys[i].nativeElement.setAttribute(
          'points',
          `${vx.toFixed(1)},${vy.toFixed(1)} ${e1x.toFixed(1)},${e1y.toFixed(1)} ${ocx.toFixed(1)},${ocy.toFixed(1)} ${e2x.toFixed(1)},${e2y.toFixed(1)}`
        );
      }
    }

    // 4. Deep exponential zoom into center of lens (p = 0.24 -> 0.84) + intensity kinetic surge
    const zoomRaw = clamp01((p - 0.24) / 0.60);
    const zoomExp = Math.pow(13.5, zoomRaw * 0.85 + easeInQuart(zoomRaw) * 0.25);
    const zoomScale = zoomExp * (1 + intensity * 0.12 * (0.35 + zoomRaw));
    const zoomEl = this.zoomGroupRef?.nativeElement;
    if (zoomEl) {
      const fadeOutPastMax = 1 - clamp01((p - 0.80) / 0.14);
      zoomEl.style.transform = `translate3d(0, 0, 0) scale(${zoomScale.toFixed(3)})`;
      zoomEl.style.opacity = fadeOutPastMax.toFixed(3);
    }

    // 5. Scroll intensity glow & radial speed halo
    const glowEl = this.opticalGlowRef?.nativeElement;
    if (glowEl) {
      const glowOp = Math.min(0.85, 0.14 + intensity * 0.45 + zoomRaw * 0.22);
      const glowScale = 1 + intensity * 0.26 + zoomRaw * 0.6;
      glowEl.style.opacity = glowOp.toFixed(3);
      glowEl.style.transform = `translate3d(0, 0, 0) scale(${glowScale.toFixed(3)})`;
    }

    const speedRingEl = this.speedRingRef?.nativeElement;
    if (speedRingEl) {
      const haloOp = Math.min(0.9, 0.12 + intensity * 0.65) * (1 - clamp01((p - 0.72) / 0.12));
      speedRingEl.style.opacity = haloOp.toFixed(3);
      speedRingEl.style.transform = `scale(${(1 + intensity * 0.08).toFixed(3)}) rotate(${(p * 120).toFixed(1)}deg)`;
    }

    // 6. Optical tunnel vignette -> smooth cinema blackout (p = 0.62 -> 0.90)
    const tunnelEl = this.tunnelRef?.nativeElement;
    if (tunnelEl) {
      tunnelEl.style.opacity = easeInOut((p - 0.46) / 0.32).toFixed(3);
    }

    const blackoutT = easeInOut((p - 0.66) / 0.22);
    const exitToGalleryT = easeInOut((p - 0.92) / 0.08);
    const veilOpacity = blackoutT * (1 - exitToGalleryT * 0.15);

    const veilEl = this.blackoutVeilRef?.nativeElement;
    if (veilEl) {
      veilEl.style.opacity = veilOpacity.toFixed(3);
    }

    const hintEl = this.blackoutHintRef?.nativeElement;
    if (hintEl) {
      const hintPeak = Math.sin(clamp01((p - 0.72) / 0.22) * Math.PI);
      hintEl.style.opacity = hintPeak.toFixed(3);
      hintEl.style.transform = `translate3d(0, ${((1 - hintPeak) * 10).toFixed(1)}px, 0)`;
    }

    // 7. Live top telemetry HUD (DOM direct updates -> zero Angular change detection)
    const focalList = [35, 50, 85, 135, 200];
    const focalIdx = Math.min(focalList.length - 1, Math.floor(p * focalList.length));
    const focalStr = `${focalList[focalIdx]}MM`;
    if (focalStr !== this.lastHudFocal && this.hudFocalRef?.nativeElement) {
      this.hudFocalRef.nativeElement.textContent = focalStr;
      this.lastHudFocal = focalStr;
    }

    const fStops = ['f/2.8', 'f/4.0', 'f/5.6', 'f/8.0', 'f/11', 'f/16'];
    const fIdx = Math.min(fStops.length - 1, Math.floor(clamp01(p / 0.35) * fStops.length));
    const fStr = fStops[fIdx];
    if (fStr !== this.lastHudFstop && this.hudApertureRef?.nativeElement) {
      this.hudApertureRef.nativeElement.textContent = fStr;
      this.lastHudFstop = fStr;
    }

    const intFill = this.hudIntensityFillRef?.nativeElement;
    if (intFill) {
      const fillScale = Math.max(0.08, Math.min(1, intensity / 1.1));
      intFill.style.transform = `scaleX(${fillScale.toFixed(3)})`;
    }
  }
}
