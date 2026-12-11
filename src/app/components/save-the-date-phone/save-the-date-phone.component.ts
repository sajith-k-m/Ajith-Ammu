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

        <!-- Centered Luxury Smartphone Mockup sitting IN FRONT (z-index: 6) -->
        <div #phoneRigRef class="phone-chassis-rig">
          <div class="phone-bezel">
            <!-- Side Hardware Buttons -->
            <span class="hw-btn hw-vol-up" aria-hidden="true"></span>
            <span class="hw-btn hw-vol-dn" aria-hidden="true"></span>
            <span class="hw-btn hw-power" aria-hidden="true"></span>

            <!-- OLED Velvet Display -->
            <div class="phone-screen-viewport">
              <!-- Realistic Dynamic Island & Subtle Top Status -->
              <div class="phone-top-chrome" aria-hidden="true">
                <span class="chrome-label">A&amp;A</span>
                <div class="dynamic-island">
                  <span class="island-cam"></span>
                </div>
                <span class="chrome-label">✦</span>
              </div>

              <!-- Subtle Metallic Foil Shimmer inside Screen -->
              <div class="screen-ambient-sheen" aria-hidden="true"></div>

              <!-- State A (Visible while phone enters & background text passes): ONLY "SAVE THE DATE" -->
              <div #screenIntroRef class="phone-screen-panel panel-intro">
                <span class="screen-ornament-line">✦</span>
                <div class="save-date-stacked">
                  <span class="sd-word">SAVE</span>
                  <span class="sd-word mid">THE</span>
                  <span class="sd-word">DATE</span>
                </div>
                <span class="screen-ornament-line">✦</span>
                <span class="screen-hint-pill">SCROLL TO REVEAL</span>
              </div>

              <!-- State B (Reveals smoothly AFTER background "FOURTH APRIL 2027" passes): SAVE THE DATE + 4TH APRIL 2027 -->
              <div #screenRevealRef class="phone-screen-panel panel-reveal">
                <div class="reveal-crest-badge" aria-hidden="true">
                  <img
                    src="assets/images/logo-crest.webp"
                    alt=""
                    width="44"
                    height="44"
                    class="mini-crest-img"
                  />
                </div>
                <span class="reveal-kicker">SAVE THE DATE</span>
                <span class="reveal-rule" aria-hidden="true"></span>
                <div class="reveal-date-hero">
                  <span class="hero-day-month">4TH APRIL</span>
                  <span class="hero-year">2027</span>
                </div>
                <span class="reveal-venue-tag">SUNDAY &bull; KOTTARAKKARA</span>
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

    /* Smartphone Centered Rig in Foreground */
    .phone-chassis-rig {
      position: relative;
      z-index: 6;
      will-change: transform, opacity;
      filter: drop-shadow(0 30px 60px rgba(34, 14, 10, 0.28));
    }

    .phone-bezel {
      position: relative;
      width: clamp(232px, 24vw, 290px);
      aspect-ratio: 9 / 18.6;
      padding: 10px;
      border-radius: 42px;
      background: linear-gradient(145deg, #d7b26d 0%, #3a231b 24%, #1a0f0c 55%, #3f261c 82%, #c9a15a 100%);
      box-shadow:
        inset 0 0 0 1.5px rgba(255, 240, 206, 0.38),
        0 18px 42px rgba(20, 8, 6, 0.35);

      @media (max-width: 640px) {
        width: clamp(214px, 58vw, 256px);
        border-radius: 36px;
        padding: 8px;
      }
    }

    .hw-btn {
      position: absolute;
      width: 3px;
      border-radius: 3px;
      background: linear-gradient(180deg, #c9a15a, #5c3d28);

      &.hw-vol-up { left: -3px; top: 21%; height: 34px; }
      &.hw-vol-dn { left: -3px; top: 30%; height: 34px; }
      &.hw-power { right: -3px; top: 25%; height: 48px; }
    }

    .phone-screen-viewport {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: 33px;
      overflow: hidden;
      background: radial-gradient(ellipse 90% 80% at 50% 35%, #2c1416 0%, #16090b 65%, #0c0506 100%);
      box-shadow: inset 0 0 0 1px rgba(255, 236, 198, 0.14);

      @media (max-width: 640px) {
        border-radius: 29px;
      }
    }

    .phone-top-chrome {
      position: absolute;
      top: 10px;
      left: 14px;
      right: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      z-index: 10;

      .chrome-label {
        font-family: var(--font-royal);
        font-size: 9px;
        letter-spacing: 0.14em;
        color: rgba(250, 224, 154, 0.65);
      }

      .dynamic-island {
        width: 64px;
        height: 18px;
        border-radius: 999px;
        background: #050203;
        border: 1px solid rgba(255, 255, 255, 0.06);
        display: flex;
        align-items: center;
        justify-content: flex-end;
        padding-right: 6px;

        .island-cam {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: radial-gradient(circle, #304b7a 0%, #0d1322 70%);
          border: 1px solid rgba(255, 255, 255, 0.12);
        }
      }
    }

    .screen-ambient-sheen {
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(255, 242, 212, 0.08) 0%, rgba(255, 242, 212, 0) 42%, rgba(223, 178, 93, 0.05) 100%);
      pointer-events: none;
      z-index: 9;
    }

    .phone-screen-panel {
      position: absolute;
      inset: 0;
      padding: 46px 18px 34px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      will-change: transform, opacity;
    }

    /* Panel 1: ONLY "SAVE THE DATE" */
    .panel-intro {
      gap: 14px;

      .screen-ornament-line {
        font-size: 13px;
        color: #dfb25d;
        opacity: 0.85;
      }

      .save-date-stacked {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
      }

      .sd-word {
        font-family: var(--font-royal);
        font-size: clamp(29px, 3vw, 36px);
        font-weight: 700;
        letter-spacing: 0.14em;
        line-height: 1.08;
        background: linear-gradient(160deg, #fff5d6 0%, #dfb25d 52%, #b57b28 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;

        &.mid {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: clamp(20px, 2vw, 24px);
          letter-spacing: 0.24em;
          font-weight: 400;
          color: #f6e7d1;
          background: none;
          -webkit-background-clip: border-box;
          background-clip: border-box;
          margin: 2px 0;
        }
      }

      .screen-hint-pill {
        margin-top: 8px;
        padding: 5px 12px;
        border-radius: 999px;
        border: 1px solid rgba(223, 178, 93, 0.34);
        font-size: 8.5px;
        font-weight: 600;
        letter-spacing: 0.22em;
        color: rgba(250, 232, 198, 0.72);
      }
    }

    /* Panel 2: "SAVE THE DATE" + "4TH APRIL 2027" */
    .panel-reveal {
      gap: 9px;
      opacity: 0;
      transform: translate3d(0, 36px, 0);

      .reveal-crest-badge {
        width: 44px;
        height: 44px;
        margin-bottom: 2px;

        .mini-crest-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 50%;
        }
      }

      .reveal-kicker {
        font-family: var(--font-sans);
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.28em;
        color: rgba(250, 224, 154, 0.88);
      }

      .reveal-rule {
        width: 48px;
        height: 1px;
        background: linear-gradient(90deg, transparent, #dfb25d, transparent);
        margin: 2px 0;
      }

      .reveal-date-hero {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        margin: 2px 0;

        .hero-day-month {
          font-family: var(--font-royal);
          font-size: clamp(24px, 2.5vw, 31px);
          font-weight: 700;
          letter-spacing: 0.08em;
          line-height: 1.08;
          background: linear-gradient(155deg, #fff8e2 0%, #fae09a 48%, #c98e32 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .hero-year {
          font-family: var(--font-royal);
          font-size: clamp(32px, 3.3vw, 40px);
          font-weight: 700;
          letter-spacing: 0.16em;
          line-height: 1;
          color: #fbf3e6;
        }
      }

      .reveal-venue-tag {
        margin-top: 4px;
        font-size: 8.5px;
        font-weight: 600;
        letter-spacing: 0.18em;
        color: rgba(247, 234, 212, 0.7);
      }

      .reveal-couple-sig {
        margin-top: 4px;
        font-family: var(--font-handwriting);
        font-size: 20px;
        color: #dfb25d;
      }
    }

    .phone-home-bar {
      position: absolute;
      bottom: 8px;
      left: 50%;
      transform: translateX(-50%);
      width: 36%;
      height: 4px;
      border-radius: 999px;
      background: rgba(255, 244, 224, 0.32);
      z-index: 10;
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
