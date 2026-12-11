import {
  Component,
  AfterViewInit,
  OnDestroy,
  inject,
  ElementRef,
  ViewChild,
  NgZone,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-save-the-date-phone',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      #runwayRef
      class="save-date-runway"
      aria-label="Save the Date 4th April 2027 Scroll Showcase"
    >
      <div class="save-date-sticky-stage">
        <!-- Dynamic Studio Background Layers (GPU opacity crossfades, zero repaint) -->
        <div #bgObsidianRef class="studio-backdrop layer-obsidian" aria-hidden="true"></div>
        <div #bgTealRef class="studio-backdrop layer-peacock" aria-hidden="true"></div>

        <!-- Arcord-Style Sweeping Architectural Curve Ribbon behind the Phone -->
        <div #ribbonStageRef class="studio-ribbon-stage" aria-hidden="true">
          <svg
            viewBox="0 0 1440 720"
            preserveAspectRatio="xMidYMid slice"
            class="studio-ribbon-svg"
          >
            <!-- Soft Champagne Gold Rim Highlight -->
            <path
              d="M -60 510 C 120 140, 560 90, 720 155 C 920 235, 920 475, 1140 475 L 1520 475"
              fill="none"
              stroke="rgba(223, 178, 93, 0.34)"
              stroke-width="112"
              stroke-linecap="round"
            />
            <!-- Primary Bold Architectural Dark Obsidian Curve -->
            <path
              #ribbonPathRef
              d="M -60 510 C 120 140, 560 90, 720 155 C 920 235, 920 475, 1140 475 L 1520 475"
              fill="none"
              stroke="#141011"
              stroke-width="104"
              stroke-linecap="round"
              stroke-dasharray="2400"
              stroke-dashoffset="0"
            />
          </svg>
        </div>

        <!-- Ambient Luxury Halo behind the Phone -->
        <div #haloRef class="ambient-date-halo" aria-hidden="true"></div>

        <!-- Beat 2 Giant Marquee Typography ("FOURTH • APRIL • 2027") scrolling BEHIND the Phone -->
        <div class="marquee-clip-plane" aria-hidden="true">
          <div #marqueeTrackRef class="marquee-bg-text">
            <span class="marquee-word">FOURTH</span>
            <span class="marquee-sep">&bull;</span>
            <span class="marquee-word accent">APRIL</span>
            <span class="marquee-sep">&bull;</span>
            <span class="marquee-word">2027</span>
          </div>
        </div>

        <!-- Beat 3 Terracotta Editorial Display Word ("AJITH & AMMU") anchored BEHIND the Phone during Peacock Mood -->
        <div #editorialBgRef class="editorial-backdrop-word" aria-hidden="true">
          <span>AJITH</span>
          <span class="ed-amp">&amp;</span>
          <span>AMMU</span>
        </div>

        <!-- Centered Flagship Sleek Titanium-Black iPhone Mockup IN FRONT (z-index: 6) -->
        <div #phoneRigRef class="phone-chassis-rig">
          <div class="phone-bezel">
            <!-- Precision Brushed Titanium Side Hardware Buttons -->
            <span class="hw-btn hw-action" aria-hidden="true"></span>
            <span class="hw-btn hw-vol-up" aria-hidden="true"></span>
            <span class="hw-btn hw-vol-dn" aria-hidden="true"></span>
            <span class="hw-btn hw-power" aria-hidden="true"></span>

            <!-- Jet-Black OLED Display -->
            <div class="phone-screen-viewport">
              <!-- Realistic Status Bar + Dynamic Island -->
              <div class="phone-top-chrome" aria-hidden="true">
                <span class="chrome-time">9:41</span>
                <div class="dynamic-island">
                  <span class="island-sensor"></span>
                  <span class="island-cam"></span>
                </div>
                <span class="chrome-status-dots">
                  <span class="sig-bars">
                    <i></i><i></i><i></i>
                  </span>
                  <span class="batt-pill"><i></i></span>
                </span>
              </div>

              <!-- Fine Architectural Hairline Frame inside Glass -->
              <div class="screen-inner-frame" aria-hidden="true"></div>

              <!-- Tactile Gorilla-Glass Diagonal Specular Sheen -->
              <div class="screen-ambient-sheen" aria-hidden="true"></div>

              <!-- State A (Visible while phone enters & background "FOURTH APRIL 2027" passes): ONLY "SAVE THE DATE" -->
              <div #screenIntroRef class="phone-screen-panel panel-intro">
                <span class="intro-micro-tag">A &amp; A &bull; INVITATION</span>
                <span class="intro-hairline" aria-hidden="true"></span>
                <div class="save-date-stacked">
                  <span class="sd-word">SAVE</span>
                  <span class="sd-word mid">the</span>
                  <span class="sd-word">DATE</span>
                </div>
                <span class="intro-hairline" aria-hidden="true"></span>
                <div class="scroll-prompt-micro" aria-hidden="true">
                  <span class="prompt-label">KEEP SCROLLING</span>
                  <span class="prompt-chevron">&darr;</span>
                </div>
              </div>

              <!-- State B (Reveals cleanly AFTER background "FOURTH APRIL 2027" passes): Pastel Editorial Bento inside Phone -->
              <div #screenRevealRef class="phone-screen-panel panel-reveal">
                <div class="reveal-header-bar">
                  <img
                    src="assets/images/logo-crest.webp"
                    alt=""
                    width="30"
                    height="30"
                    class="mini-crest-img"
                  />
                  <span class="reveal-kicker">SAVE THE DATE</span>
                </div>

                <!-- Primary Warm Cream Hero Card inside Phone -->
                <div class="reveal-hero-bento">
                  <div class="hero-card-top">
                    <span class="hero-day-month">4TH APRIL</span>
                    <span class="hero-year">2027</span>
                  </div>

                  <!-- Crisp Minimalist Calendar Strip highlighting Sunday 04 -->
                  <div class="mini-cal-strip" aria-hidden="true">
                    <span class="cal-col"><small>FRI</small><b>02</b></span>
                    <span class="cal-col"><small>SAT</small><b>03</b></span>
                    <span class="cal-col active"><small>SUN</small><b>04</b></span>
                    <span class="cal-col"><small>MON</small><b>05</b></span>
                  </div>
                </div>

                <!-- 2-Column Editorial Pastel Tiles inside Phone (Inspired by Modern App Bento Cards) -->
                <div class="reveal-bento-grid">
                  <div class="bento-tile tile-blush">
                    <span class="tile-tag">MUHURTHAM</span>
                    <strong class="tile-val">10:15 AM</strong>
                    <span class="tile-sub">Meenam 21</span>
                  </div>
                  <div class="bento-tile tile-sage">
                    <span class="tile-tag">SANCTUARY</span>
                    <strong class="tile-val">St. Paul's</strong>
                    <span class="tile-sub">Kottarakkara</span>
                  </div>
                </div>

                <span class="reveal-couple-sig">Ajith &amp; Ammu</span>
              </div>

              <!-- Bottom Home Gesture Bar -->
              <div class="phone-home-bar" aria-hidden="true"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .save-date-runway {
      position: relative;
      width: 100vw;
      margin-left: calc(50% - 50vw);
      margin-right: calc(50% - 50vw);
      height: calc(100vh + 1750px);
      height: calc(100dvh + 1750px);
      pointer-events: none;
    }

    .save-date-sticky-stage {
      position: sticky;
      top: 0;
      width: 100%;
      height: 100vh;
      height: 100dvh;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
    }

    /* Full-bleed Studio Atmospheric Crossfade Layers */
    .studio-backdrop {
      position: absolute;
      inset: 0;
      opacity: 0;
      z-index: 0;
      will-change: opacity;
      pointer-events: none;
    }

    .layer-obsidian {
      background: radial-gradient(
        ellipse 95% 80% at 50% 48%,
        #221b19 0%,
        #151110 56%,
        #0d0a0a 100%
      );
    }

    .layer-peacock {
      background: radial-gradient(
        ellipse 95% 82% at 50% 48%,
        #1c454c 0%,
        #15363c 55%,
        #0e2529 100%
      );
    }

    /* Architectural Curved Ribbon Stage behind Phone */
    .studio-ribbon-stage {
      position: absolute;
      inset: 0;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      will-change: opacity, transform;
      pointer-events: none;

      .studio-ribbon-svg {
        width: 100%;
        height: 100%;
        min-width: 960px;
      }
    }

    .ambient-date-halo {
      position: absolute;
      z-index: 2;
      width: min(680px, 90vw);
      height: min(680px, 90vw);
      border-radius: 50%;
      background: radial-gradient(
        circle at 50% 50%,
        rgba(223, 178, 93, 0.16) 0%,
        rgba(228, 138, 91, 0.08) 46%,
        transparent 72%
      );
      opacity: 0.45;
      transform: scale(0.92);
      will-change: transform, opacity;
    }

    /* Background Scrolling Marquee Typography BEHIND the Phone */
    .marquee-clip-plane {
      position: absolute;
      inset: 0;
      z-index: 3;
      display: flex;
      align-items: center;
      overflow: hidden;
      pointer-events: none;
    }

    .marquee-bg-text {
      display: inline-flex;
      align-items: baseline;
      gap: clamp(22px, 3.6vw, 54px);
      white-space: nowrap;
      will-change: transform, opacity;
      opacity: 0;
      padding: 0 24px;

      .marquee-word {
        font-family: var(--font-royal);
        font-size: clamp(72px, 14vw, 196px);
        font-weight: 800;
        letter-spacing: 0.08em;
        line-height: 0.92;
        color: #f0e5d1;
        text-shadow: 0 10px 36px rgba(0, 0, 0, 0.35);
      }

      .marquee-word.accent {
        color: #dfb25d;
      }

      .marquee-sep {
        font-size: clamp(32px, 5vw, 68px);
        color: rgba(223, 178, 93, 0.65);
        transform: translateY(-0.18em);
      }
    }

    /* Beat 3 Editorial Terracotta Backdrop Word anchored BEHIND the Phone */
    .editorial-backdrop-word {
      position: absolute;
      z-index: 3;
      display: flex;
      align-items: baseline;
      justify-content: center;
      gap: clamp(18px, 3vw, 44px);
      white-space: nowrap;
      font-family: var(--font-royal);
      font-size: clamp(64px, 11.5vw, 158px);
      font-weight: 800;
      letter-spacing: 0.07em;
      line-height: 0.95;
      color: #e48a5b;
      opacity: 0;
      will-change: transform, opacity;
      pointer-events: none;
      text-shadow: 0 12px 34px rgba(0, 0, 0, 0.25);

      .ed-amp {
        font-family: var(--font-handwriting);
        font-size: 0.92em;
        color: #fae09a;
        font-weight: 400;
      }
    }

    /* Sleek Brushed Titanium-Black Pro Phone Rig IN FRONT */
    .phone-chassis-rig {
      position: relative;
      z-index: 6;
      width: clamp(246px, 26vw, 296px);
      aspect-ratio: 9 / 19.3;
      will-change: transform, opacity;
      transform: translate3d(0, 90px, 0) scale(0.72);
      opacity: 0;
      filter: drop-shadow(0 30px 58px rgba(0, 0, 0, 0.48))
              drop-shadow(0 10px 20px rgba(0, 0, 0, 0.28));
    }

    .phone-bezel {
      position: relative;
      width: 100%;
      height: 100%;
      padding: 6px;
      border-radius: 44px;
      background: linear-gradient(
        135deg,
        #4e4944 0%,
        #1f1c1b 16%,
        #100e0e 52%,
        #2b2624 84%,
        #5a534c 100%
      );
      box-shadow:
        inset 0 0 0 1.2px rgba(255, 240, 210, 0.16),
        inset 0 2px 3px rgba(255, 255, 255, 0.18),
        inset 0 -2px 4px rgba(0, 0, 0, 0.85);
    }

    /* Precision Machined Titanium Side Hardware Buttons */
    .hw-btn {
      position: absolute;
      border-radius: 2px;
      background: linear-gradient(180deg, #524c46, #1b1817 50%, #443e3a);
      box-shadow: inset 0 0.5px 0 rgba(255, 255, 255, 0.28);
    }

    .hw-action {
      left: -2.5px;
      top: 86px;
      width: 2.5px;
      height: 18px;
    }

    .hw-vol-up {
      left: -2.5px;
      top: 120px;
      width: 2.5px;
      height: 36px;
    }

    .hw-vol-dn {
      left: -2.5px;
      top: 164px;
      width: 2.5px;
      height: 36px;
    }

    .hw-power {
      right: -2.5px;
      top: 132px;
      width: 2.5px;
      height: 54px;
    }

    /* Jet-Black OLED Screen */
    .phone-screen-viewport {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 38px;
      overflow: hidden;
      background: radial-gradient(
        ellipse 115% 80% at 50% 24%,
        #1a1718 0%,
        #0a090b 65%,
        #050507 100%
      );
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.06);
    }

    /* Realistic iOS Status Bar + Dynamic Island */
    .phone-top-chrome {
      position: relative;
      z-index: 10;
      padding: 10px 18px 0;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;

      .chrome-time {
        font-family: var(--font-sans);
        font-size: 9.5px;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.88);
        letter-spacing: 0.02em;
      }

      .dynamic-island {
        width: 70px;
        height: 19px;
        border-radius: 999px;
        background: #000000;
        border: 0.6px solid rgba(255, 255, 255, 0.09);
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding: 0 7px;
        gap: 6px;
        box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.04);

        .island-sensor {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: rgba(65, 85, 130, 0.35);
        }

        .island-cam {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 35%, #244572, #070b14 72%);
          box-shadow: inset 0 0 0 0.8px rgba(255, 255, 255, 0.14);
        }
      }

      .chrome-status-dots {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 5px;

        .sig-bars {
          display: inline-flex;
          align-items: flex-end;
          gap: 1.5px;
          height: 8px;

          i {
            width: 2px;
            border-radius: 1px;
            background: rgba(255, 255, 255, 0.84);
            &:nth-child(1) { height: 4px; }
            &:nth-child(2) { height: 6px; }
            &:nth-child(3) { height: 8px; }
          }
        }

        .batt-pill {
          width: 15px;
          height: 8px;
          border-radius: 2.5px;
          border: 1px solid rgba(255, 255, 255, 0.65);
          padding: 1px;
          display: flex;

          i {
            width: 100%;
            height: 100%;
            border-radius: 1px;
            background: rgba(255, 255, 255, 0.88);
          }
        }
      }
    }

    /* Fine Gold Hairline Architectural Inner Border */
    .screen-inner-frame {
      position: absolute;
      inset: 9px;
      border-radius: 30px;
      border: 1px solid rgba(223, 178, 93, 0.18);
      pointer-events: none;
      z-index: 4;
    }

    /* Tactile Diagonal Glass Reflection */
    .screen-ambient-sheen {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        130deg,
        rgba(255, 255, 255, 0.085) 0%,
        rgba(255, 255, 255, 0.015) 36%,
        transparent 52%
      );
      pointer-events: none;
      z-index: 8;
    }

    .phone-screen-panel {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 18px 24px;
      text-align: center;
      will-change: transform, opacity;
      z-index: 5;
    }

    /* Panel 1: ONLY "SAVE THE DATE" */
    .panel-intro {
      gap: 14px;
      opacity: 1;

      .intro-micro-tag {
        font-family: var(--font-sans);
        font-size: 8px;
        font-weight: 600;
        letter-spacing: 0.28em;
        color: rgba(255, 245, 224, 0.68);
      }

      .intro-hairline {
        width: 36px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(223, 178, 93, 0.72), transparent);
      }

      .save-date-stacked {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;

        .sd-word {
          font-family: var(--font-royal);
          font-size: clamp(28px, 3vw, 35px);
          font-weight: 700;
          letter-spacing: 0.18em;
          line-height: 1.06;
          background: linear-gradient(
            155deg,
            #ffffff 0%,
            #fae4a8 46%,
            #d4a24c 100%
          );
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .sd-word.mid {
          font-family: var(--font-serif-italic);
          font-style: italic;
          font-weight: 400;
          font-size: clamp(16px, 1.8vw, 20px);
          letter-spacing: 0.12em;
          color: #e6c67e;
          background: none;
          -webkit-background-clip: border-box;
          background-clip: border-box;
          margin: 1px 0;
        }
      }

      .scroll-prompt-micro {
        margin-top: 8px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;

        .prompt-label {
          font-family: var(--font-sans);
          font-size: 7.5px;
          font-weight: 600;
          letter-spacing: 0.26em;
          color: rgba(223, 178, 93, 0.74);
        }

        .prompt-chevron {
          font-size: 11px;
          color: rgba(255, 245, 224, 0.65);
          animation: subtleBounce 1.5s ease-in-out infinite;
        }
      }
    }

    @keyframes subtleBounce {
      0%, 100% { transform: translateY(0); opacity: 0.55; }
      50% { transform: translateY(3px); opacity: 1; }
    }

    /* Panel 2: Editorial Pastel Bento Revealed Card inside Titanium OLED Screen */
    .panel-reveal {
      gap: 8px;
      padding: 40px 14px 20px;
      opacity: 0;
      transform: translate3d(0, 80px, 0);

      .reveal-header-bar {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;

        .mini-crest-img {
          width: 28px;
          height: 28px;
          object-fit: contain;
          border-radius: 50%;
        }

        .reveal-kicker {
          font-family: var(--font-sans);
          font-size: 8.5px;
          font-weight: 700;
          letter-spacing: 0.24em;
          color: #f4d692;
        }
      }

      .reveal-hero-bento {
        width: 100%;
        padding: 12px 10px 10px;
        border-radius: 16px;
        background: linear-gradient(155deg, #f8efd2 0%, #f1dfae 100%);
        color: #1c120e;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;

        .hero-card-top {
          display: flex;
          flex-direction: column;
          align-items: center;
          line-height: 1.04;
        }

        .hero-day-month {
          font-family: var(--font-royal);
          font-size: clamp(19px, 2vw, 23px);
          font-weight: 800;
          letter-spacing: 0.08em;
          color: #2f1419;
        }

        .hero-year {
          font-family: var(--font-royal);
          font-size: clamp(24px, 2.5vw, 29px);
          font-weight: 800;
          letter-spacing: 0.16em;
          color: #160c0b;
        }
      }

      .mini-cal-strip {
        width: 100%;
        padding-top: 6px;
        border-top: 1px solid rgba(47, 20, 25, 0.14);
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 3px;

        .cal-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1px;
          padding: 3px 2px;
          border-radius: 7px;

          small {
            font-size: 6px;
            font-weight: 700;
            letter-spacing: 0.06em;
            color: rgba(28, 18, 14, 0.55);
          }

          b {
            font-family: var(--font-sans);
            font-size: 9px;
            font-weight: 700;
            color: rgba(28, 18, 14, 0.78);
          }

          &.active {
            background: #17363c;

            small {
              color: #f3ce83;
            }
            b {
              color: #ffffff;
              font-weight: 800;
            }
          }
        }
      }

      /* 2-Column Editorial Pastel Tiles */
      .reveal-bento-grid {
        width: 100%;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 7px;
      }

      .bento-tile {
        border-radius: 13px;
        padding: 9px 7px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        text-align: center;
        box-shadow: 0 6px 14px rgba(0, 0, 0, 0.22);

        &.tile-blush {
          background: linear-gradient(155deg, #f8d8d4 0%, #f1c1ba 100%);
          color: #321318;
        }

        &.tile-sage {
          background: linear-gradient(155deg, #d7edd0 0%, #c1e0b8 100%);
          color: #13291e;
        }

        .tile-tag {
          font-size: 6px;
          font-weight: 800;
          letter-spacing: 0.14em;
          opacity: 0.72;
        }

        .tile-val {
          font-family: var(--font-royal);
          font-size: 11px;
          font-weight: 800;
          line-height: 1.1;
        }

        .tile-sub {
          font-size: 7.5px;
          font-weight: 600;
          opacity: 0.8;
        }
      }

      .reveal-couple-sig {
        margin-top: 2px;
        font-family: var(--font-handwriting);
        font-size: 18px;
        color: #f4d28b;
      }
    }

    .phone-home-bar {
      position: absolute;
      bottom: 7px;
      left: 50%;
      transform: translateX(-50%);
      width: 34%;
      height: 3.5px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.36);
      z-index: 12;
    }
  `]
})
export class SaveTheDatePhoneComponent implements AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);

  @ViewChild('runwayRef') private runwayRef?: ElementRef<HTMLElement>;
  @ViewChild('bgObsidianRef') private bgObsidianRef?: ElementRef<HTMLElement>;
  @ViewChild('bgTealRef') private bgTealRef?: ElementRef<HTMLElement>;
  @ViewChild('ribbonStageRef') private ribbonStageRef?: ElementRef<HTMLElement>;
  @ViewChild('ribbonPathRef') private ribbonPathRef?: ElementRef<SVGPathElement>;
  @ViewChild('haloRef') private haloRef?: ElementRef<HTMLElement>;
  @ViewChild('marqueeTrackRef') private marqueeTrackRef?: ElementRef<HTMLElement>;
  @ViewChild('editorialBgRef') private editorialBgRef?: ElementRef<HTMLElement>;
  @ViewChild('phoneRigRef') private phoneRigRef?: ElementRef<HTMLElement>;
  @ViewChild('screenIntroRef') private screenIntroRef?: ElementRef<HTMLElement>;
  @ViewChild('screenRevealRef') private screenRevealRef?: ElementRef<HTMLElement>;

  private observer: IntersectionObserver | null = null;
  private scrollUnlisten: (() => void) | null = null;
  private resizeUnlisten: (() => void) | null = null;
  private rafId: number | null = null;

  private inView = false;
  private vw = 1280;
  private marqueeW = 1400;

  private targetP = 0;
  private currentP = 0;
  private targetEntryT = 0;
  private currentEntryT = 0;
  private lastTickMs = 0;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;

    const runway = this.runwayRef?.nativeElement;
    if (!runway) return;

    this.ngZone.runOutsideAngular(() => {
      this.measureTrack();

      const updateTargets = () => {
        const rect = runway.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const maxTravel = Math.max(1, rect.height - vh);
        this.targetP = Math.max(0, Math.min(1, -rect.top / maxTravel));
        this.targetEntryT = Math.max(0, Math.min(1, (vh * 0.92 - rect.top) / (vh * 0.72)));
      };

      const tick = (now: number) => {
        this.rafId = null;
        const dtMs = Math.min(34, Math.max(6, now - this.lastTickMs));
        this.lastTickMs = now;

        updateTargets();
        const alpha = 1 - Math.pow(1 - 0.16, dtMs / 16);
        this.currentP += (this.targetP - this.currentP) * alpha;
        this.currentEntryT += (this.targetEntryT - this.currentEntryT) * alpha;

        if (Math.abs(this.targetP - this.currentP) < 0.0004) this.currentP = this.targetP;
        if (Math.abs(this.targetEntryT - this.currentEntryT) < 0.0004) this.currentEntryT = this.targetEntryT;

        this.applyTransforms(this.currentP, this.currentEntryT);

        if (
          this.inView &&
          (Math.abs(this.targetP - this.currentP) > 0.0004 ||
            Math.abs(this.targetEntryT - this.currentEntryT) > 0.0004)
        ) {
          this.rafId = requestAnimationFrame(tick);
        }
      };

      const scheduleTick = () => {
        if (this.rafId === null) {
          this.lastTickMs = performance.now();
          this.rafId = requestAnimationFrame(tick);
        }
      };

      const onScroll = () => {
        if (this.inView) {
          scheduleTick();
        }
      };

      const onResize = () => {
        this.measureTrack();
        scheduleTick();
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      this.scrollUnlisten = () => window.removeEventListener('scroll', onScroll);
      this.resizeUnlisten = () => window.removeEventListener('resize', onResize);

      if (typeof IntersectionObserver !== 'undefined') {
        this.observer = new IntersectionObserver(
          (entries) => {
            const vis = entries.some((e) => e.isIntersecting);
            this.inView = vis;
            if (vis) scheduleTick();
          },
          { rootMargin: '240px 0px 240px 0px' }
        );
        this.observer.observe(runway);
      } else {
        this.inView = true;
        scheduleTick();
      }

      if (typeof document !== 'undefined' && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          this.measureTrack();
          scheduleTick();
        }).catch(() => {});
      }

      updateTargets();
      this.currentP = this.targetP;
      this.currentEntryT = this.targetEntryT;
      this.applyTransforms(this.currentP, this.currentEntryT);
    });
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.observer) this.observer.disconnect();
    if (this.scrollUnlisten) this.scrollUnlisten();
    if (this.resizeUnlisten) this.resizeUnlisten();
  }

  private measureTrack(): void {
    this.vw = window.innerWidth || 1280;
    const trackEl = this.marqueeTrackRef?.nativeElement;
    if (trackEl) {
      this.marqueeW = trackEl.offsetWidth || 1400;
    }
  }

  private applyTransforms(p: number, entryT: number): void {
    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const smooth = (v: number) => {
      const t = clamp01(v);
      return t * t * (3 - 2 * t);
    };
    const easeOutBack = (v: number) => {
      const t = clamp01(v);
      const c1 = 1.35;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    const obsidianEl = this.bgObsidianRef?.nativeElement;
    const tealEl = this.bgTealRef?.nativeElement;
    const ribbonStageEl = this.ribbonStageRef?.nativeElement;
    const ribbonPathEl = this.ribbonPathRef?.nativeElement;
    const phoneEl = this.phoneRigRef?.nativeElement;
    const marqueeEl = this.marqueeTrackRef?.nativeElement;
    const editorialBgEl = this.editorialBgRef?.nativeElement;
    const introEl = this.screenIntroRef?.nativeElement;
    const revealEl = this.screenRevealRef?.nativeElement;
    const haloEl = this.haloRef?.nativeElement;

    // Seamless Studio Mood Crossfades:
    // 0.00 -> 0.16: Parchment with Bold Sweeping Curved Ribbon behind Phone
    // 0.12 -> 0.68: Velvet Obsidian Charcoal with Ivory/Gold "FOURTH • APRIL • 2027" behind Phone
    // 0.64 -> 0.90: Deep Peacock Teal with Terracotta "AJITH & AMMU" + Bento Date Inside Phone
    // 0.88 -> 1.00: Smoothly returns to transparent parchment into Countdown
    const obsIn = smooth((p - 0.09) / 0.14);
    const obsOut = smooth((p - 0.60) / 0.12);
    const obsOp = clamp01(obsIn * (1 - obsOut));

    const tealIn = smooth((p - 0.62) / 0.12);
    const tealOut = smooth((p - 0.88) / 0.10);
    const tealOp = clamp01(tealIn * (1 - tealOut));

    if (obsidianEl) {
      obsidianEl.style.opacity = obsOp.toFixed(3);
    }
    if (tealEl) {
      tealEl.style.opacity = tealOp.toFixed(3);
    }

    // Beat 1 Curved Ribbon behind Phone (visible on entry parchment & sweeps out cleanly as Obsidian fades in)
    const ribbonDraw = smooth(entryT * 1.15);
    const ribbonExit = smooth((p - 0.12) / 0.14);
    if (ribbonStageEl) {
      const rOp = clamp01(entryT * 1.3) * (1 - ribbonExit);
      ribbonStageEl.style.opacity = rOp.toFixed(3);
      ribbonStageEl.style.transform = `translate3d(${(-ribbonExit * 90).toFixed(1)}px, ${(ribbonExit * 28).toFixed(1)}px, 0)`;
    }
    if (ribbonPathEl) {
      ribbonPathEl.style.strokeDashoffset = (2400 * (1 - ribbonDraw)).toFixed(0);
    }

    // Phone Entry & Exit Lift Choreography
    const popT = easeOutBack(entryT);
    const exitLiftT = smooth((p - 0.88) / 0.12);
    const popScale = (0.70 + 0.30 * popT) * (1 - 0.06 * exitLiftT);
    const popY = (1 - smooth(entryT)) * 90 - exitLiftT * 58;
    const phoneOp = clamp01(entryT * 1.45) * (1 - 0.25 * exitLiftT);

    if (phoneEl) {
      phoneEl.style.opacity = phoneOp.toFixed(3);
      phoneEl.style.transform = `translate3d(0, ${popY.toFixed(1)}px, 0) scale(${popScale.toFixed(4)})`;
    }

    // Beat 2: Background "FOURTH • APRIL • 2027" travels right-to-left BEHIND the phone (p = 0.08 -> 0.70)
    const passT = clamp01((p - 0.08) / 0.62);
    if (marqueeEl) {
      const startX = this.vw * 0.96;
      const endX = -(this.marqueeW + this.vw * 0.14);
      const x = startX + (endX - startX) * passT;
      const visOp = passT <= 0.01 || passT >= 0.99 ? 0 : Math.min(1, passT * 14, (1 - passT) * 12);
      marqueeEl.style.opacity = (visOp * 0.94).toFixed(3);
      marqueeEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    }

    // Beat 3: Terracotta Editorial Display "AJITH & AMMU" glides behind phone during Peacock Mood
    const swapT = smooth((p - 0.70) / 0.13);
    if (editorialBgEl) {
      const edOp = swapT * (1 - exitLiftT);
      const edX = (1 - swapT) * 120 - exitLiftT * 70;
      editorialBgEl.style.opacity = (edOp * 0.92).toFixed(3);
      editorialBgEl.style.transform = `translate3d(${edX.toFixed(1)}px, 0, 0)`;
    }

    // Inside Phone Screen Transition: ZERO overlap — Intro exits before Reveal enters
    const introOutOp = clamp01(1 - swapT * 2.2);
    const revealInOp = clamp01((swapT - 0.32) / 0.68);
    if (introEl) {
      introEl.style.opacity = introOutOp.toFixed(3);
      introEl.style.transform = `translate3d(0, ${(-swapT * 96).toFixed(1)}px, 0) scale(${(1 - swapT * 0.08).toFixed(4)})`;
    }
    if (revealEl) {
      revealEl.style.opacity = revealInOp.toFixed(3);
      revealEl.style.transform = `translate3d(0, ${((1 - swapT) * 92).toFixed(1)}px, 0) scale(${(0.94 + swapT * 0.06).toFixed(4)})`;
    }

    if (haloEl) {
      const haloScale = 0.88 + 0.18 * Math.sin(p * Math.PI) + 0.12 * swapT;
      haloEl.style.opacity = (0.35 + 0.40 * swapT - 0.25 * exitLiftT).toFixed(3);
      haloEl.style.transform = `scale(${haloScale.toFixed(3)})`;
    }
  }
}
