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
        <!-- Ambient Luxury Arch Accent behind the Phone -->
        <div #haloRef class="ambient-date-halo" aria-hidden="true"></div>

        <!-- Background Giant Marquee Typography ("FOURTH APRIL 2027") scrolling BEHIND the Phone -->
        <div class="marquee-clip-plane" aria-hidden="true">
          <div #marqueeTrackRef class="marquee-bg-text">
            <span class="marquee-word">FOURTH</span>
            <span class="marquee-sep">&bull;</span>
            <span class="marquee-word accent">APRIL</span>
            <span class="marquee-sep">&bull;</span>
            <span class="marquee-word">2027</span>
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

              <!-- Fine Architectural Arch Hairline Frame inside Glass -->
              <div class="screen-inner-frame" aria-hidden="true"></div>

              <!-- Tactile Gorilla-Glass Diagonal Specular Sheen -->
              <div class="screen-ambient-sheen" aria-hidden="true"></div>

              <!-- State A (Visible while phone enters & background text passes): ONLY "SAVE THE DATE" -->
              <div #screenIntroRef class="phone-screen-panel panel-intro">
                <span class="intro-micro-tag">A &amp; A &bull; CORDIALLY INVITE YOU</span>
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

              <!-- State B (Reveals cleanly AFTER background "FOURTH APRIL 2027" passes): SAVE THE DATE + 4TH APRIL 2027 -->
              <div #screenRevealRef class="phone-screen-panel panel-reveal">
                <div class="reveal-crest-badge" aria-hidden="true">
                  <img
                    src="assets/images/logo-crest.webp"
                    alt=""
                    width="42"
                    height="42"
                    class="mini-crest-img"
                  />
                </div>
                <span class="reveal-kicker">SAVE THE DATE</span>

                <div class="reveal-date-card">
                  <span class="hero-day-month">4TH APRIL</span>
                  <span class="hero-year">2027</span>

                  <!-- Crisp Minimalist Calendar Strip highlighting Sunday 04 -->
                  <div class="mini-cal-strip" aria-hidden="true">
                    <span class="cal-col"><small>FRI</small><b>02</b></span>
                    <span class="cal-col"><small>SAT</small><b>03</b></span>
                    <span class="cal-col active"><small>SUN</small><b>04</b></span>
                    <span class="cal-col"><small>MON</small><b>05</b></span>
                  </div>
                </div>

                <span class="reveal-venue-tag">KOTTARAKKARA &bull; KERALA</span>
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

    .ambient-date-halo {
      position: absolute;
      width: min(720px, 92vw);
      height: min(720px, 92vw);
      border-radius: 50%;
      background: radial-gradient(
        circle at 50% 50%,
        rgba(223, 178, 93, 0.24) 0%,
        rgba(198, 128, 86, 0.10) 42%,
        rgba(247, 243, 238, 0) 72%
      );
      z-index: 1;
      opacity: 0.5;
      will-change: transform, opacity;
      pointer-events: none;
    }

    /* Full-width clip plane strictly behind the smartphone */
    .marquee-clip-plane {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      overflow: hidden;
      z-index: 2;
      pointer-events: none;
    }

    .marquee-bg-text {
      display: inline-flex;
      align-items: baseline;
      gap: clamp(22px, 3.6vw, 54px);
      white-space: nowrap;
      will-change: transform, opacity;
      font-family: var(--font-royal);
      font-size: clamp(72px, 14.2vw, 186px);
      font-weight: 700;
      letter-spacing: 0.04em;
      line-height: 0.95;
      color: #2b1310;
      opacity: 0.9;
      text-transform: uppercase;

      .marquee-sep {
        font-size: 0.42em;
        color: #b47c2b;
        vertical-align: middle;
        transform: translateY(-0.18em);
      }

      .accent {
        color: #7c2d23;
      }
    }

    /* Smartphone Centered Rig in Foreground — Slim Obsidian Titanium Pro */
    .phone-chassis-rig {
      position: relative;
      z-index: 6;
      will-change: transform, opacity;
      filter: drop-shadow(0 32px 54px rgba(10, 6, 5, 0.36));
    }

    .phone-bezel {
      position: relative;
      width: clamp(232px, 23vw, 282px);
      aspect-ratio: 9 / 19.2;
      padding: 6px;
      border-radius: 44px;
      background: linear-gradient(
        138deg,
        #736c63 0%,
        #22201e 18%,
        #0f0e0d 52%,
        #2a2623 84%,
        #8a7e6e 100%
      );
      box-shadow:
        inset 0 0 0 1px rgba(255, 255, 255, 0.22),
        inset 0 1px 2px rgba(255, 245, 224, 0.28),
        0 20px 44px rgba(12, 8, 6, 0.38),
        0 4px 12px rgba(12, 8, 6, 0.18);

      @media (max-width: 640px) {
        width: clamp(210px, 56vw, 248px);
        border-radius: 38px;
        padding: 5.5px;
      }
    }

    .hw-btn {
      position: absolute;
      width: 2.5px;
      border-radius: 2px;
      background: linear-gradient(180deg, #686058, #282421);

      &.hw-action { left: -2.5px; top: 15.5%; height: 18px; }
      &.hw-vol-up { left: -2.5px; top: 21.5%; height: 32px; }
      &.hw-vol-dn { left: -2.5px; top: 30%; height: 32px; }
      &.hw-power { right: -2.5px; top: 24.5%; height: 48px; }
    }

    .phone-screen-viewport {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 38.5px;
      overflow: hidden;
      background: radial-gradient(ellipse 85% 60% at 50% 32%, #181617 0%, #09090b 64%, #040405 100%);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);

      @media (max-width: 640px) {
        border-radius: 33px;
      }
    }

    .phone-top-chrome {
      position: absolute;
      top: 10px;
      left: 18px;
      right: 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      z-index: 12;

      .chrome-time {
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', var(--font-sans);
        font-size: 9.5px;
        font-weight: 600;
        letter-spacing: 0.02em;
        color: rgba(255, 255, 255, 0.88);
      }

      .dynamic-island {
        width: 58px;
        height: 16px;
        border-radius: 999px;
        background: #000000;
        border: 0.5px solid rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 5px;

        .island-sensor {
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.04);
        }

        .island-cam {
          width: 5.5px;
          height: 5.5px;
          border-radius: 50%;
          background: radial-gradient(circle, #3d629c 0%, #0c1526 75%);
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1);
        }
      }

      .chrome-status-dots {
        display: inline-flex;
        align-items: center;
        gap: 4px;

        .sig-bars {
          display: inline-flex;
          align-items: flex-end;
          gap: 1.5px;
          height: 7px;

          i {
            display: block;
            width: 1.6px;
            border-radius: 1px;
            background: rgba(255, 255, 255, 0.85);
            &:nth-child(1) { height: 3px; }
            &:nth-child(2) { height: 5px; }
            &:nth-child(3) { height: 7px; }
          }
        }

        .batt-pill {
          width: 12px;
          height: 6.5px;
          border-radius: 2px;
          border: 1px solid rgba(255, 255, 255, 0.55);
          padding: 1px;
          display: inline-flex;
          align-items: center;

          i {
            display: block;
            width: 100%;
            height: 100%;
            border-radius: 0.5px;
            background: rgba(255, 255, 255, 0.9);
          }
        }
      }
    }

    .screen-inner-frame {
      position: absolute;
      inset: 34px 11px 22px;
      border-radius: 26px;
      border: 1px solid rgba(223, 178, 93, 0.18);
      pointer-events: none;
      z-index: 8;
    }

    .screen-ambient-sheen {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        118deg,
        rgba(255, 255, 255, 0.08) 0%,
        rgba(255, 255, 255, 0.025) 36%,
        rgba(255, 255, 255, 0) 37.5%
      );
      pointer-events: none;
      z-index: 11;
    }

    .phone-screen-panel {
      position: absolute;
      inset: 0;
      padding: 46px 20px 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      will-change: transform, opacity;
      z-index: 9;
    }

    /* Panel 1: ONLY "SAVE THE DATE" */
    .panel-intro {
      gap: 12px;

      .intro-micro-tag {
        font-size: 7.5px;
        font-weight: 600;
        letter-spacing: 0.25em;
        color: rgba(255, 244, 224, 0.52);
      }

      .intro-hairline {
        width: 34px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(223, 178, 93, 0.65), transparent);
      }

      .save-date-stacked {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        padding: 4px 0;
      }

      .sd-word {
        font-family: var(--font-royal);
        font-size: clamp(27px, 2.8vw, 35px);
        font-weight: 700;
        letter-spacing: 0.18em;
        line-height: 1.06;
        background: linear-gradient(160deg, #ffffff 0%, #fae5b2 55%, #cf983c 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;

        &.mid {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: clamp(19px, 1.9vw, 23px);
          letter-spacing: 0.2em;
          font-weight: 400;
          color: rgba(255, 255, 255, 0.88);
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
          font-size: 7.5px;
          font-weight: 600;
          letter-spacing: 0.26em;
          color: rgba(223, 178, 93, 0.72);
        }

        .prompt-chevron {
          font-size: 11px;
          color: rgba(255, 245, 224, 0.6);
          animation: subtleBounce 1.5s ease-in-out infinite;
        }
      }
    }

    @keyframes subtleBounce {
      0%, 100% { transform: translateY(0); opacity: 0.55; }
      50% { transform: translateY(3px); opacity: 1; }
    }

    /* Panel 2: "SAVE THE DATE" + "4TH APRIL 2027" + Mini Calendar Card */
    .panel-reveal {
      gap: 9px;
      opacity: 0;
      transform: translate3d(0, 80px, 0);

      .reveal-crest-badge {
        width: 40px;
        height: 40px;

        .mini-crest-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 50%;
        }
      }

      .reveal-kicker {
        font-family: var(--font-sans);
        font-size: 8.5px;
        font-weight: 700;
        letter-spacing: 0.28em;
        color: rgba(250, 228, 178, 0.85);
      }

      .reveal-date-card {
        width: 100%;
        padding: 13px 10px 11px;
        border-radius: 16px;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.055) 0%, rgba(255, 255, 255, 0.015) 100%);
        border: 1px solid rgba(223, 178, 93, 0.28);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;

        .hero-day-month {
          font-family: var(--font-royal);
          font-size: clamp(20px, 2.2vw, 26px);
          font-weight: 700;
          letter-spacing: 0.1em;
          line-height: 1.08;
          background: linear-gradient(155deg, #ffffff 0%, #fae09a 52%, #cfa048 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .hero-year {
          font-family: var(--font-royal);
          font-size: clamp(27px, 2.9vw, 34px);
          font-weight: 700;
          letter-spacing: 0.18em;
          line-height: 1.04;
          color: #ffffff;
        }
      }

      .mini-cal-strip {
        margin-top: 8px;
        padding-top: 7px;
        width: 100%;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 4px;

        .cal-col {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1px;
          padding: 4px 2px;
          border-radius: 8px;

          small {
            font-size: 6.5px;
            font-weight: 600;
            letter-spacing: 0.08em;
            color: rgba(255, 255, 255, 0.42);
          }

          b {
            font-family: var(--font-sans);
            font-size: 9.5px;
            font-weight: 600;
            color: rgba(255, 255, 255, 0.65);
          }

          &.active {
            background: linear-gradient(150deg, #e7c06f, #b8812e);

            small {
              color: #140c08;
            }
            b {
              color: #0b0705;
              font-weight: 800;
            }
          }
        }
      }

      .reveal-venue-tag {
        margin-top: 2px;
        font-size: 7.5px;
        font-weight: 600;
        letter-spacing: 0.2em;
        color: rgba(255, 255, 255, 0.55);
      }

      .reveal-couple-sig {
        font-family: var(--font-handwriting);
        font-size: 19px;
        color: #f3ce83;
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
  @ViewChild('haloRef') private haloRef?: ElementRef<HTMLElement>;
  @ViewChild('marqueeTrackRef') private marqueeTrackRef?: ElementRef<HTMLElement>;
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

    const phoneEl = this.phoneRigRef?.nativeElement;
    const marqueeEl = this.marqueeTrackRef?.nativeElement;
    const introEl = this.screenIntroRef?.nativeElement;
    const revealEl = this.screenRevealRef?.nativeElement;
    const haloEl = this.haloRef?.nativeElement;

    // Beat 1: Phone pops up as stage enters view; Beat 4: Phone lifts upward at end (p = 0.88 -> 1.0)
    const popT = easeOutBack(entryT);
    const exitLiftT = smooth((p - 0.88) / 0.12);
    const popScale = (0.70 + 0.30 * popT) * (1 - 0.06 * exitLiftT);
    const popY = (1 - smooth(entryT)) * 90 - exitLiftT * 58;
    const phoneOp = clamp01(entryT * 1.45) * (1 - 0.25 * exitLiftT);

    if (phoneEl) {
      phoneEl.style.opacity = phoneOp.toFixed(3);
      phoneEl.style.transform = `translate3d(0, ${popY.toFixed(1)}px, 0) scale(${popScale.toFixed(4)})`;
    }

    // Beat 2: Background "FOURTH • APRIL • 2027" travels right-to-left BEHIND the phone (p = 0.06 -> 0.72)
    const passT = clamp01((p - 0.06) / 0.66);
    if (marqueeEl) {
      const startX = this.vw * 0.96;
      const endX = -(this.marqueeW + this.vw * 0.14);
      const x = startX + (endX - startX) * passT;
      const visOp = passT <= 0.01 || passT >= 0.99 ? 0 : Math.min(1, passT * 14, (1 - passT) * 12);
      marqueeEl.style.opacity = (visOp * 0.92).toFixed(3);
      marqueeEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    }

    // Beat 3: Inside the phone screen — until background finishes, show ONLY "SAVE THE DATE";
    // after background passes (p >= 0.70), slide to reveal "SAVE THE DATE / 4TH APRIL 2027" cleanly with zero text overlap!
    const swapT = smooth((p - 0.70) / 0.13);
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
      haloEl.style.opacity = (0.35 + 0.45 * swapT - 0.25 * exitLiftT).toFixed(3);
      haloEl.style.transform = `scale(${haloScale.toFixed(3)})`;
    }
  }
}
