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
      aria-label="From Kollam to Kozhikode — Save the Date 4th April 2027"
    >
      <div class="save-date-sticky-stage">
        <!-- Dynamic Studio Background Layers (GPU opacity crossfades, zero repaint) -->
        <div #bgObsidianRef class="studio-backdrop layer-obsidian" aria-hidden="true"></div>
        <div #bgTealRef class="studio-backdrop layer-peacock" aria-hidden="true"></div>

        <!-- Beat 1: Scenic Highway Journey ("KOLLAM" -> Wide Multi-Curve Black Road + White Dashed Center Line -> "KOZHIKODE") -->
        <div #roadStageRef class="road-journey-stage" aria-hidden="true">
          <div class="road-canvas-wrap">
            <svg
              viewBox="0 0 1200 620"
              preserveAspectRatio="xMidYMid meet"
              class="road-journey-svg"
            >
              <defs>
                <!-- Smooth Mask so crisp white broken dashes uncover along the road without sliding -->
                <mask id="roadDashRevealMask" maskUnits="userSpaceOnUse">
                  <path
                    #roadDashMaskRef
                    d="M 110 485 C 185 180, 355 150, 445 335 C 535 510, 675 505, 745 310 C 815 120, 955 135, 1090 145"
                    fill="none"
                    stroke="#ffffff"
                    stroke-width="32"
                    stroke-linecap="butt"
                  />
                </mask>
              </defs>

              <!-- Outer Ambient Shoulder Shadow -->
              <path
                #roadAmbientRef
                d="M 110 485 C 185 180, 355 150, 445 335 C 535 510, 675 505, 745 310 C 815 120, 955 135, 1090 145"
                fill="none"
                stroke="rgba(120, 82, 42, 0.22)"
                stroke-width="92"
                stroke-linecap="round"
              />

              <!-- Warm Antique Gold Highway Curbing -->
              <path
                #roadBorderRef
                d="M 110 485 C 185 180, 355 150, 445 335 C 535 510, 675 505, 745 310 C 815 120, 955 135, 1090 145"
                fill="none"
                stroke="rgba(223, 178, 93, 0.72)"
                stroke-width="78"
                stroke-linecap="round"
              />

              <!-- Dark Inner Shoulder Trim -->
              <path
                #roadTrimRef
                d="M 110 485 C 185 180, 355 150, 445 335 C 535 510, 675 505, 745 310 C 815 120, 955 135, 1090 145"
                fill="none"
                stroke="#29221f"
                stroke-width="70"
                stroke-linecap="round"
              />

              <!-- Primary Wide Obsidian Black Asphalt Road -->
              <path
                #roadAsphaltRef
                d="M 110 485 C 185 180, 355 150, 445 335 C 535 510, 675 505, 745 310 C 815 120, 955 135, 1090 145"
                fill="none"
                stroke="#141111"
                stroke-width="64"
                stroke-linecap="round"
              />

              <!-- Subtle Crown Highlight Along Asphalt Center -->
              <path
                #roadCrownRef
                d="M 110 485 C 185 180, 355 150, 445 335 C 535 510, 675 505, 745 310 C 815 120, 955 135, 1090 145"
                fill="none"
                stroke="rgba(255, 255, 255, 0.045)"
                stroke-width="26"
                stroke-linecap="round"
              />

              <!-- Crisp Broken White Highway Stripes Drawing from Kollam to Kozhikode -->
              <path
                d="M 110 485 C 185 180, 355 150, 445 335 C 535 510, 675 505, 745 310 C 815 120, 955 135, 1090 145"
                fill="none"
                stroke="rgba(255, 250, 240, 0.96)"
                stroke-width="4.6"
                stroke-dasharray="26 19"
                stroke-linecap="round"
                mask="url(#roadDashRevealMask)"
              />

              <!-- Start Junction Marker (Kollam) -->
              <g #kollamDotRef class="road-node-group">
                <circle cx="110" cy="485" r="20" fill="rgba(223, 178, 93, 0.25)" />
                <circle cx="110" cy="485" r="10" fill="#dfb25d" stroke="#141111" stroke-width="3" />
              </g>

              <!-- End Junction Marker (Kozhikode) -->
              <g #kozhikodeDotRef class="road-node-group" style="opacity: 0;">
                <circle cx="1090" cy="145" r="21" fill="rgba(223, 178, 93, 0.30)" />
                <circle cx="1090" cy="145" r="10.5" fill="#dfb25d" stroke="#141111" stroke-width="3" />
              </g>

              <!-- Live Golden Highway Beacon Riding the Drawing Tip -->
              <g #travelerBeaconRef style="opacity: 0;">
                <circle cx="110" cy="485" r="16" fill="rgba(250, 224, 154, 0.32)" />
                <circle cx="110" cy="485" r="6.5" fill="#fff6e0" stroke="#dfb25d" stroke-width="2.5" />
              </g>
            </svg>

            <!-- Start Label: KOLLAM (Bride's Hometown) -->
            <div #kollamPinRef class="milestone-pin pin-kollam">
              <div class="pin-card">
                <span class="pin-kicker">FROM</span>
                <span class="pin-city">KOLLAM</span>
              </div>
              <span class="pin-stem"></span>
            </div>

            <!-- Destination Label: KOZHIKODE (Groom's Hometown) -->
            <div #kozhikodePinRef class="milestone-pin pin-kozhikode">
              <div class="pin-card dest">
                <span class="pin-kicker">TO</span>
                <span class="pin-city">KOZHIKODE</span>
              </div>
              <span class="pin-stem"></span>
            </div>
          </div>
        </div>

        <!-- Ambient Luxury Halo behind the Phone -->
        <div #haloRef class="ambient-date-halo" aria-hidden="true"></div>

        <!-- Beat 3 Marquee Pass 1: "FOURTH • APRIL • 2027" scrolling BEHIND the Phone -->
        <div class="marquee-clip-plane" aria-hidden="true">
          <div #marqueeTrack1Ref class="marquee-bg-text pass-date">
            <span class="marquee-word">FOURTH</span>
            <span class="marquee-sep">&bull;</span>
            <span class="marquee-word accent">APRIL</span>
            <span class="marquee-sep">&bull;</span>
            <span class="marquee-word">2027</span>
          </div>
        </div>

        <!-- Beat 4 Marquee Pass 2: "AJITH • & • AMMU" completely passing BEHIND the Phone before next reveal -->
        <div class="marquee-clip-plane" aria-hidden="true">
          <div #marqueeTrack2Ref class="marquee-bg-text pass-couple">
            <span class="marquee-word couple">AJITH</span>
            <span class="marquee-amp">&amp;</span>
            <span class="marquee-word couple">AMMU</span>
          </div>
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

              <!-- State A (Visible when phone pops up & until BOTH "FOURTH APRIL 2027" AND "AJITH AMMU" finish passing): ONLY "SAVE THE DATE" -->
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

              <!-- State B (Reveals ONLY AFTER "AJITH & AMMU" completely goes through behind the phone): Bento Date Showcase -->
              <div #screenRevealRef class="phone-screen-panel panel-reveal">
                <div class="reveal-header-bar">
                  <img
                    src="assets/images/logo-crest.webp"
                    alt=""
                    width="28"
                    height="28"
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

                <!-- 2-Column Editorial Pastel Tiles inside Phone -->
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
      height: calc(100vh + 3100px);
      height: calc(100dvh + 3100px);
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

    /* Beat 1: Scenic Highway Stage (Kollam -> Kozhikode) */
    .road-journey-stage {
      position: absolute;
      inset: 0;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: center;
      will-change: opacity, transform;
      pointer-events: none;
    }

    .road-canvas-wrap {
      position: relative;
      width: min(1180px, 95vw);
      aspect-ratio: 1200 / 620;

      .road-journey-svg {
        width: 100%;
        height: 100%;
        overflow: visible;
        filter: drop-shadow(0 18px 34px rgba(42, 18, 12, 0.18));
      }
    }

    .milestone-pin {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
      will-change: transform, opacity;

      .pin-card {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: clamp(5px, 0.9vw, 8px) clamp(11px, 1.8vw, 18px);
        border-radius: 999px;
        background: #171211;
        border: 1.5px solid rgba(223, 178, 93, 0.72);
        box-shadow: 0 12px 28px rgba(24, 14, 12, 0.25);
        white-space: nowrap;

        &.dest {
          background: linear-gradient(145deg, #2a120c, #171010);
          border-color: #f3ce83;
        }
      }

      .pin-kicker {
        font-family: var(--font-sans);
        font-size: clamp(7px, 0.9vw, 8.5px);
        font-weight: 700;
        letter-spacing: 0.24em;
        color: rgba(243, 206, 131, 0.85);
        line-height: 1;
        margin-bottom: 2px;
      }

      .pin-city {
        font-family: var(--font-royal);
        font-size: clamp(11px, 1.65vw, 17px);
        font-weight: 700;
        letter-spacing: 0.14em;
        color: #fff6e6;
        line-height: 1.05;
      }

      .pin-stem {
        width: 2px;
        height: clamp(12px, 2vw, 22px);
        background: linear-gradient(180deg, #dfb25d, rgba(223, 178, 93, 0.2));
      }
    }

    .pin-kollam {
      left: 9.2%;
      top: 82.8%;
      flex-direction: column-reverse;
      transform: translate(-24%, 0);
      opacity: 0;

      .pin-stem {
        background: linear-gradient(0deg, #dfb25d, rgba(223, 178, 93, 0.25));
      }
    }

    .pin-kozhikode {
      left: 90.8%;
      top: 19.2%;
      transform: translate(-76%, -100%) scale(0.75);
      opacity: 0;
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
      opacity: 0;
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

      .marquee-word.couple {
        color: #e48a5b;
      }

      .marquee-amp {
        font-family: var(--font-handwriting);
        font-size: clamp(68px, 12vw, 168px);
        color: #fae09a;
        font-weight: 400;
      }

      .marquee-sep {
        font-size: clamp(32px, 5vw, 68px);
        color: rgba(223, 178, 93, 0.65);
        transform: translateY(-0.18em);
      }
    }

    /* Sleek Brushed Titanium-Black Pro Phone Rig IN FRONT */
    .phone-chassis-rig {
      position: relative;
      z-index: 6;
      width: clamp(246px, 26vw, 296px);
      aspect-ratio: 9 / 19.3;
      will-change: transform, opacity;
      transform: translate3d(0, 96px, 0) scale(0.72);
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

    .screen-inner-frame {
      position: absolute;
      inset: 9px;
      border-radius: 30px;
      border: 1px solid rgba(223, 178, 93, 0.18);
      pointer-events: none;
      z-index: 4;
    }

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
  @ViewChild('roadStageRef') private roadStageRef?: ElementRef<HTMLElement>;
  @ViewChild('roadAmbientRef') private roadAmbientRef?: ElementRef<SVGPathElement>;
  @ViewChild('roadBorderRef') private roadBorderRef?: ElementRef<SVGPathElement>;
  @ViewChild('roadTrimRef') private roadTrimRef?: ElementRef<SVGPathElement>;
  @ViewChild('roadAsphaltRef') private roadAsphaltRef?: ElementRef<SVGPathElement>;
  @ViewChild('roadCrownRef') private roadCrownRef?: ElementRef<SVGPathElement>;
  @ViewChild('roadDashMaskRef') private roadDashMaskRef?: ElementRef<SVGPathElement>;
  @ViewChild('kollamDotRef') private kollamDotRef?: ElementRef<SVGGElement>;
  @ViewChild('kozhikodeDotRef') private kozhikodeDotRef?: ElementRef<SVGGElement>;
  @ViewChild('travelerBeaconRef') private travelerBeaconRef?: ElementRef<SVGGElement>;
  @ViewChild('kollamPinRef') private kollamPinRef?: ElementRef<HTMLElement>;
  @ViewChild('kozhikodePinRef') private kozhikodePinRef?: ElementRef<HTMLElement>;
  @ViewChild('haloRef') private haloRef?: ElementRef<HTMLElement>;
  @ViewChild('marqueeTrack1Ref') private marqueeTrack1Ref?: ElementRef<HTMLElement>;
  @ViewChild('marqueeTrack2Ref') private marqueeTrack2Ref?: ElementRef<HTMLElement>;
  @ViewChild('phoneRigRef') private phoneRigRef?: ElementRef<HTMLElement>;
  @ViewChild('screenIntroRef') private screenIntroRef?: ElementRef<HTMLElement>;
  @ViewChild('screenRevealRef') private screenRevealRef?: ElementRef<HTMLElement>;

  private observer: IntersectionObserver | null = null;
  private scrollUnlisten: (() => void) | null = null;
  private resizeUnlisten: (() => void) | null = null;
  private rafId: number | null = null;

  private inView = false;
  private vw = 1280;
  private marquee1W = 1400;
  private marquee2W = 1100;
  private roadLen = 1040;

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
      this.initRoadGeometry();
      this.measureTracks();

      const updateTargets = () => {
        const rect = runway.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const maxTravel = Math.max(1, rect.height - vh);
        this.targetP = Math.max(0, Math.min(1, -rect.top / maxTravel));
        this.targetEntryT = Math.max(0, Math.min(1, (vh * 0.90 - rect.top) / (vh * 0.72)));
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
        this.measureTracks();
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
          this.measureTracks();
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

  private initRoadGeometry(): void {
    const asphalt = this.roadAsphaltRef?.nativeElement;
    const roadPaths = [
      this.roadAmbientRef?.nativeElement,
      this.roadBorderRef?.nativeElement,
      this.roadTrimRef?.nativeElement,
      asphalt,
      this.roadCrownRef?.nativeElement,
      this.roadDashMaskRef?.nativeElement
    ];
    if (asphalt && typeof asphalt.getTotalLength === 'function') {
      const len = Math.ceil(asphalt.getTotalLength()) + 6;
      this.roadLen = len;
      const lenStr = `${len}`;
      for (const pathEl of roadPaths) {
        if (pathEl) {
          pathEl.style.strokeDasharray = lenStr;
          pathEl.style.strokeDashoffset = lenStr;
        }
      }
    }
  }

  private measureTracks(): void {
    this.vw = window.innerWidth || 1280;
    const t1 = this.marqueeTrack1Ref?.nativeElement;
    const t2 = this.marqueeTrack2Ref?.nativeElement;
    if (t1) this.marquee1W = t1.offsetWidth || 1400;
    if (t2) this.marquee2W = t2.offsetWidth || 1100;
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
    const roadStageEl = this.roadStageRef?.nativeElement;
    const ambientEl = this.roadAmbientRef?.nativeElement;
    const borderEl = this.roadBorderRef?.nativeElement;
    const trimEl = this.roadTrimRef?.nativeElement;
    const asphaltEl = this.roadAsphaltRef?.nativeElement;
    const crownEl = this.roadCrownRef?.nativeElement;
    const maskEl = this.roadDashMaskRef?.nativeElement;
    const kollamDotEl = this.kollamDotRef?.nativeElement;
    const kozhikodeDotEl = this.kozhikodeDotRef?.nativeElement;
    const beaconEl = this.travelerBeaconRef?.nativeElement;
    const kollamPinEl = this.kollamPinRef?.nativeElement;
    const kozhikodePinEl = this.kozhikodePinRef?.nativeElement;
    const phoneEl = this.phoneRigRef?.nativeElement;
    const marquee1El = this.marqueeTrack1Ref?.nativeElement;
    const marquee2El = this.marqueeTrack2Ref?.nativeElement;
    const introEl = this.screenIntroRef?.nativeElement;
    const revealEl = this.screenRevealRef?.nativeElement;
    const haloEl = this.haloRef?.nativeElement;

    // -----------------------------------------------------------------------
    // BEAT 1 (p = 0.00 -> 0.42): Extended Wide Highway Journey (KOLLAM -> KOZHIKODE)
    //   p = 0.00 -> 0.34: Smoothly draws wider multi-curve highway & broken center dashes
    //   p = 0.30 -> 0.42: Holds completed road with TO KOZHIKODE pin before fading out
    // -----------------------------------------------------------------------
    const roadDraw = smooth(p / 0.34);
    const dashDraw = smooth((p - 0.01) / 0.33);
    const kozhArriveT = smooth((p - 0.29) / 0.055);
    const roadFadeOut = smooth((p - 0.40) / 0.10);

    if (roadStageEl) {
      const roadStageOp = clamp01(entryT * 1.4) * (1 - roadFadeOut);
      roadStageEl.style.opacity = roadStageOp.toFixed(3);
      roadStageEl.style.transform = `translate3d(0, ${(-roadFadeOut * 34).toFixed(1)}px, 0) scale(${(1 - roadFadeOut * 0.05).toFixed(4)})`;
    }

    const roadOffset = (this.roadLen * (1 - roadDraw)).toFixed(1);
    const dashOffset = (this.roadLen * (1 - dashDraw)).toFixed(1);
    if (ambientEl) ambientEl.style.strokeDashoffset = roadOffset;
    if (borderEl) borderEl.style.strokeDashoffset = roadOffset;
    if (trimEl) trimEl.style.strokeDashoffset = roadOffset;
    if (asphaltEl) asphaltEl.style.strokeDashoffset = roadOffset;
    if (crownEl) crownEl.style.strokeDashoffset = roadOffset;
    if (maskEl) maskEl.style.strokeDashoffset = dashOffset;

    if (beaconEl && asphaltEl && typeof asphaltEl.getPointAtLength === 'function') {
      const beaconVis = clamp01(roadDraw * 6) * (1 - smooth((roadDraw - 0.94) / 0.06)) * (1 - roadFadeOut);
      beaconEl.style.opacity = beaconVis.toFixed(3);
      if (beaconVis > 0.01) {
        const pt = asphaltEl.getPointAtLength(Math.min(this.roadLen - 6, roadDraw * (this.roadLen - 6)));
        beaconEl.setAttribute('transform', `translate(${(pt.x - 110).toFixed(1)} ${(pt.y - 485).toFixed(1)})`);
      }
    }

    if (kollamDotEl) kollamDotEl.style.opacity = clamp01(entryT * 1.5).toFixed(3);
    if (kollamPinEl) {
      const kScale = 0.85 + 0.15 * easeOutBack(clamp01(entryT * 1.25));
      kollamPinEl.style.opacity = clamp01(entryT * 1.5).toFixed(3);
      kollamPinEl.style.transform = `translate(-24%, 0) scale(${kScale.toFixed(3)})`;
    }

    if (kozhikodeDotEl) kozhikodeDotEl.style.opacity = kozhArriveT.toFixed(3);
    if (kozhikodePinEl) {
      const zScale = 0.72 + 0.28 * easeOutBack(kozhArriveT);
      kozhikodePinEl.style.opacity = kozhArriveT.toFixed(3);
      kozhikodePinEl.style.transform = `translate(-76%, -100%) scale(${zScale.toFixed(3)})`;
    }

    // -----------------------------------------------------------------------
    // BEAT 2 (p = 0.40 -> 0.49): Phone Pops Up AFTER Road Reaches Kozhikode
    // -----------------------------------------------------------------------
    const phoneInT = smooth((p - 0.40) / 0.09);
    const exitLiftT = smooth((p - 0.94) / 0.06);
    const popScale = (0.72 + 0.28 * easeOutBack(phoneInT)) * (1 - 0.06 * exitLiftT);
    const popY = (1 - phoneInT) * 96 - exitLiftT * 58;
    const phoneOp = clamp01(phoneInT * 1.35) * (1 - 0.25 * exitLiftT);

    if (phoneEl) {
      phoneEl.style.opacity = phoneOp.toFixed(3);
      phoneEl.style.transform = `translate3d(0, ${popY.toFixed(1)}px, 0) scale(${popScale.toFixed(4)})`;
    }

    // -----------------------------------------------------------------------
    // BACKDROP CROSSFADES:
    //   Obsidian Charcoal (p = 0.42 -> 0.69) for "FOURTH • APRIL • 2027"
    //   Deep Peacock Teal (p = 0.66 -> 0.94) for "AJITH & AMMU" + Bento Reveal
    //   Clean fade back to parchment (p = 0.90 -> 0.96) before Countdown
    // -----------------------------------------------------------------------
    const obsIn = smooth((p - 0.42) / 0.08);
    const obsOut = smooth((p - 0.65) / 0.08);
    const obsOp = clamp01(obsIn * (1 - obsOut));

    const tealIn = smooth((p - 0.65) / 0.08);
    const tealOut = smooth((p - 0.89) / 0.07);
    const tealOp = clamp01(tealIn * (1 - tealOut));

    if (obsidianEl) obsidianEl.style.opacity = obsOp.toFixed(3);
    if (tealEl) tealEl.style.opacity = tealOp.toFixed(3);

    // -----------------------------------------------------------------------
    // BEAT 3 (p = 0.47 -> 0.68): "FOURTH • APRIL • 2027" passes behind phone
    // -----------------------------------------------------------------------
    const pass1T = clamp01((p - 0.47) / 0.21);
    if (marquee1El) {
      const startX = this.vw * 0.96;
      const endX = -(this.marquee1W + this.vw * 0.14);
      const x1 = startX + (endX - startX) * pass1T;
      const vis1 = pass1T <= 0.01 || pass1T >= 0.99 ? 0 : Math.min(1, pass1T * 14, (1 - pass1T) * 12);
      marquee1El.style.opacity = (vis1 * 0.94).toFixed(3);
      marquee1El.style.transform = `translate3d(${x1.toFixed(1)}px, 0, 0)`;
    }

    // -----------------------------------------------------------------------
    // BEAT 4 (p = 0.67 -> 0.86): "AJITH • & • AMMU" completely passes behind phone
    // -----------------------------------------------------------------------
    const pass2T = clamp01((p - 0.67) / 0.19);
    if (marquee2El) {
      const startX2 = this.vw * 0.96;
      const endX2 = -(this.marquee2W + this.vw * 0.14);
      const x2 = startX2 + (endX2 - startX2) * pass2T;
      const vis2 = pass2T <= 0.01 || pass2T >= 0.99 ? 0 : Math.min(1, pass2T * 14, (1 - pass2T) * 12);
      marquee2El.style.opacity = (vis2 * 0.94).toFixed(3);
      marquee2El.style.transform = `translate3d(${x2.toFixed(1)}px, 0, 0)`;
    }

    // -----------------------------------------------------------------------
    // BEAT 5 (p >= 0.86): ONLY AFTER "AJITH & AMMU" completely gone behind phone -> Reveal 4th April 2027 Bento!
    // -----------------------------------------------------------------------
    const swapT = smooth((p - 0.86) / 0.07);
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
      haloEl.style.opacity = (phoneOp * (0.28 + 0.44 * swapT) * (1 - exitLiftT)).toFixed(3);
      haloEl.style.transform = `scale(${haloScale.toFixed(3)})`;
    }
  }
}
