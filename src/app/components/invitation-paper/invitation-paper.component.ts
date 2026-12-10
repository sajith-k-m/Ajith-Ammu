import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-invitation-paper',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="paper-container"
      [class.animate-text]="animateText()"
      [class.text-visible]="textVisible()"
      [class.curling]="curling()"
    >
      <!-- Paper Background Image with Baroque Flourishes -->
      <img
        class="paper-bg"
        src="assets/images/scroll-paper.webp"
        alt="Royal wedding invitation parchment"
        width="664"
        height="914"
        fetchpriority="high"
      />

      <!-- 3D Cylindrical Parchment Curvature & Candlelight Shading Layer -->
      <div class="paper-curvature-lighting" aria-hidden="true"></div>
      <div class="paper-inner-crease-frame" aria-hidden="true"></div>

      <!-- Real HTML Handwritten Text (strictly hidden until unroll finishes) -->
      <div
        class="paper-content"
        [class.show-content]="animateText() || textVisible()"
        aria-label="Wedding Invitation Details"
      >
        
        <!-- Block 1: Caveat narrative -->
        <div class="text-block block-1">
          <p class="reveal-line line-1">Once upon a time, Ammu met Ajith.</p>
          <p class="reveal-line line-2">They laughed together, made thousands of little memories,<br>annoyed each other a little,</p>
          <p class="reveal-line line-3">and finally decided</p>
          <p class="reveal-line line-4">&ldquo;Okay, let's do this forever.&rdquo;</p>
          <p class="reveal-line line-5">So now, with happy hearts and a whole lot of excitement</p>
        </div>

        <!-- Delicate Sepia Ink Calligraphic Flourish -->
        <div class="reveal-line line-5 ink-flourish-divider" aria-hidden="true">
          <svg viewBox="0 0 220 22" class="flourish-svg" fill="none">
            <path d="M12 11 C42 11, 56 4, 82 11 C94 14, 102 11, 106 11" stroke="rgba(78, 42, 20, 0.55)" stroke-width="1.2" stroke-linecap="round"/>
            <path d="M208 11 C178 11, 164 4, 138 11 C126 14, 118 11, 114 11" stroke="rgba(78, 42, 20, 0.55)" stroke-width="1.2" stroke-linecap="round"/>
            <path d="M110 4 L116 11 L110 18 L104 11 Z" fill="rgba(122, 34, 42, 0.72)"/>
            <circle cx="94" cy="11" r="1.6" fill="rgba(130, 82, 32, 0.6)"/>
            <circle cx="126" cy="11" r="1.6" fill="rgba(130, 82, 32, 0.6)"/>
          </svg>
        </div>

        <!-- Block 2: Caveat Announcement -->
        <div class="text-block block-2">
          <h1 class="reveal-line line-6 names-title">
            Ammu
            <span class="heart-wine" aria-hidden="true">
              <svg viewBox="0 0 24 24" class="wine-heart-svg">
                <defs>
                  <linearGradient id="wineHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#992332"/>
                    <stop offset="50%" stop-color="#761621"/>
                    <stop offset="100%" stop-color="#4e0b13"/>
                  </linearGradient>
                </defs>
                <path fill="url(#wineHeartGrad)" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </span>
            Ajith
          </h1>
          <p class="reveal-line line-7 getting-married">Yesss... We are getting married</p>
        </div>

        <!-- Block 3: Caveat Closing + Subtle Wax Emblem -->
        <div class="text-block block-5">
          <p class="reveal-line line-8 sign-off">With love, Ammu &amp; Ajith</p>
          <div class="reveal-line line-8 bottom-ink-seal" aria-hidden="true">
            <svg viewBox="0 0 36 14" class="seal-ornament-svg" fill="none">
              <path d="M2 7 H12 M24 7 H34" stroke="rgba(78, 42, 20, 0.45)" stroke-width="1" stroke-linecap="round"/>
              <circle cx="18" cy="7" r="3.2" fill="rgba(128, 30, 38, 0.72)"/>
              <circle cx="18" cy="7" r="1.2" fill="rgba(235, 198, 128, 0.9)"/>
            </svg>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      position: relative;
    }

    .paper-container {
      container-type: inline-size;
      container-name: paper;
      position: relative;
      width: var(--paper-w);
      height: var(--paper-h);
      aspect-ratio: 664 / 914;
      user-select: text;
      overflow: hidden;
      box-shadow: 0 18px 38px rgba(0, 0, 0, 0.5);
    }

    .paper-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
      pointer-events: none;
    }

    /* Realistic 3D Cylindrical Curvature & Candlelight Shading across Vellum Sheet */
    .paper-curvature-lighting {
      position: absolute;
      inset: 0;
      z-index: 2;
      pointer-events: none;
      background:
        linear-gradient(
          90deg,
          rgba(38, 16, 6, 0.24) 0%,
          rgba(75, 38, 16, 0.08) 7%,
          rgba(255, 248, 232, 0.08) 24%,
          rgba(255, 252, 242, 0.16) 50%,
          rgba(255, 248, 232, 0.08) 76%,
          rgba(75, 38, 16, 0.08) 93%,
          rgba(38, 16, 6, 0.24) 100%
        ),
        radial-gradient(
          ellipse 78% 72% at 50% 44%,
          rgba(255, 250, 235, 0.14) 0%,
          rgba(160, 110, 56, 0.06) 65%,
          rgba(42, 18, 6, 0.2) 100%
        );
    }

    /* Fine aged letterpress edge shadow inside the scroll border */
    .paper-inner-crease-frame {
      position: absolute;
      inset: 0;
      z-index: 2;
      pointer-events: none;
      box-shadow:
        inset 3px 0 8px rgba(38, 16, 6, 0.25),
        inset -3px 0 8px rgba(38, 16, 6, 0.25);
    }

    /* Text Container & Positioning - framed within the baroque flourishes */
    .paper-content {
      position: absolute;
      inset: 0;
      z-index: 3;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      text-align: center;
      padding: 8.5% 11% 7% 11%;
      color: #271209;
      text-shadow:
        0 0.7px 0 rgba(255, 246, 224, 0.52),
        0 0 1px rgba(42, 16, 6, 0.18);
      box-sizing: border-box;
      pointer-events: auto;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.25s ease-in, visibility 0.25s;
      text-wrap: balance;

      &.show-content {
        opacity: 1;
        visibility: visible;
      }
    }

    .text-block {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    /* Delicate Calligraphic Flourish & Seal */
    .ink-flourish-divider {
      width: 56%;
      max-width: 220px;
      margin: -1.5% 0;
      display: flex;
      justify-content: center;
      pointer-events: none;

      .flourish-svg {
        width: 100%;
        height: auto;
        display: block;
      }
    }

    .bottom-ink-seal {
      margin-top: 2px;
      width: 36px;
      display: flex;
      justify-content: center;
      pointer-events: none;

      .seal-ornament-svg {
        width: 100%;
        height: auto;
        display: block;
      }
    }

    /* Common handwriting style */
    p, h1, h2, span {
      margin: 0;
      letter-spacing: 0.015em;
    }

    .heart-wine {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: -0.05em;
      margin: 0 0.22em;
      line-height: 1;

      .wine-heart-svg {
        width: 0.74em;
        height: 0.74em;
        display: block;
      }
    }

    /* Block 1 (Caveat) - Larger, comfortable reading */
    .block-1 {
      font-family: var(--font-caveat);
      font-size: clamp(15px, 5.1cqw, 24px);
      line-height: 1.32;
      font-weight: 600;
    }

    /* Block 2 (Caveat) - Prominent hero names */
    .block-2 {
      font-family: var(--font-caveat);

      .names-title {
        font-size: clamp(32px, 11cqw, 60px);
        font-weight: 700;
        line-height: 1.05;
        color: #210e07;
      }

      .getting-married {
        font-size: clamp(15.5px, 5.2cqw, 26px);
        font-weight: 600;
        line-height: 1.22;
        margin-top: 0.3cqw;
      }
    }

    /* Block 5 (Caveat) - Warm invitation sign-off */
    .block-5 {
      font-family: var(--font-caveat);

      .sign-off {
        font-weight: 700;
        font-size: clamp(19.5px, 7.2cqw, 38px);
        line-height: 1.15;
        white-space: nowrap;
      }
    }

    /* 100% GPU Compositor Line-by-Line Ink Flow Reveal (Zero clip-path Paint cost) */
    .reveal-line {
      opacity: 0;
      transform: translate3d(-4px, 6px, 0);
    }

    .paper-container.text-visible:not(.animate-text) .reveal-line {
      opacity: 1;
      transform: translate3d(0, 0, 0);
      transition: opacity 0.35s ease-out, transform 0.35s ease-out;
    }

    .paper-container.animate-text .reveal-line {
      animation: handwritingReveal 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      will-change: transform, opacity;
    }

    .paper-container.animate-text {
      .line-1 { animation-delay: 0.00s; }
      .line-2 { animation-delay: 0.11s; }
      .line-3 { animation-delay: 0.22s; }
      .line-4 { animation-delay: 0.33s; }
      .line-5 { animation-delay: 0.44s; }
      .line-6 { animation-delay: 0.58s; }
      .line-7 { animation-delay: 0.72s; }
      .line-8 { animation-delay: 0.86s; }
    }

    @keyframes handwritingReveal {
      0% {
        transform: translate3d(-6px, 7px, 0);
        opacity: 0;
      }
      100% {
        transform: translate3d(0, 0, 0);
        opacity: 1;
      }
    }
  `]
})
export class InvitationPaperComponent {
  readonly animateText = input<boolean>(false);
  readonly textVisible = input<boolean>(false);
  readonly curling = input<boolean>(false);
}
