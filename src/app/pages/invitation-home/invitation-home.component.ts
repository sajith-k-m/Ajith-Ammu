import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  inject,
  signal,
  computed,
  ChangeDetectionStrategy,
  NgZone,
  ViewChild,
  ElementRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IntroSceneComponent } from '../../components/intro-scene/intro-scene.component';
import { DetailsSectionComponent } from '../../components/details-section/details-section.component';
import { FloatingDecorationsComponent } from '../../components/floating-decorations/floating-decorations.component';

@Component({
  selector: 'app-invitation-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    IntroSceneComponent,
    DetailsSectionComponent,
    FloatingDecorationsComponent
  ],
  template: `
    <main class="page-wrapper" [class.scroll-unlocked]="isScrollUnlocked()">

      <!-- Base Warm Espresso Brown Atmosphere Layer (Letter backdrop) -->
      <div
        class="dark-atmosphere-layer"
        [style.visibility]="peachSettled() ? 'hidden' : 'visible'"
        aria-hidden="true"
      ></div>

      <!-- Settled Textured Peach Paper Backdrop (cross-fades seamlessly underneath wave at end) -->
      <div
        #settledPeachLayer
        class="peach-settled-layer"
        aria-hidden="true"
      ></div>

      <!-- Volumetric Flowing Brown-to-Peach Liquid Wave Canvas -->
      <canvas
        #waveCanvas
        class="liquid-wave-canvas"
        aria-hidden="true"
      ></canvas>

      <!-- Interactive 3D Floating Elements & Ambient Bokeh Engine -->
      <app-floating-decorations />

      <!-- Fixed Intro Scene (Letter unrolls, then rolls up & floats off top screen) -->
      <div
        class="intro-scene-fixed-layer"
        [class.hidden-after-exit]="exitProgress() >= 1"
      >
        <app-intro-scene
          [scrollRoll]="scrollRoll()"
          [exitProgress]="exitProgress()"
          [ropeProgress]="ropeProgress()"
          [scrollVelocity]="scrollVelocity()"
          [isScrolled]="scrollY() > 10"
          (sceneCompleted)="onSceneCompleted()"
        />
      </div>

      <!-- Scroll Spacer for the Intro Choreography -->
      <div
        class="intro-scroll-track-spacer"
        aria-hidden="true"
      ></div>

      <!-- Grand Luxury Wedding Content Experience -->
      <div
        class="luxury-content-wrapper"
        [class.visible]="isScrollUnlocked()"
        [class.interactive]="detailsInteractive()"
        [style.opacity]="detailsRevealOpacity()"
        [style.pointer-events]="detailsInteractive() ? 'auto' : 'none'"
      >
        <app-details-section />
      </div>

    </main>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      min-height: 100vh;
      min-height: 100dvh;
      background-color: var(--bg-deep, #0a0406);
      color: var(--text-cream, #fbf5e8);
      font-family: var(--font-sans);
    }

    .page-wrapper {
      position: relative;
      width: 100%;
      min-height: 100vh;
      min-height: 100dvh;

      &:not(.scroll-unlocked) {
        height: 100vh;
        height: 100dvh;
        overflow: hidden;
      }

      &.scroll-unlocked {
        overflow-x: clip;
        overflow-y: visible;
      }
    }

    .dark-atmosphere-layer {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      background: radial-gradient(ellipse 78% 70% at 50% 48%, #341e14 0%, #1f110a 48%, #110805 82%, #090402 100%);
      z-index: 0;
      pointer-events: none;
    }

    .peach-settled-layer {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      background-color: #f7f3ee;
      background-image:
        radial-gradient(ellipse 90% 55% at 50% 20%, rgba(255, 246, 238, 0.45) 0%, rgba(247, 243, 238, 0.1) 70%, rgba(235, 222, 210, 0.35) 100%),
        url('/assets/images/seamless-card-texture.webp');
      background-repeat: repeat;
      background-size: 100% 100%, 380px 380px;
      z-index: 1;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      will-change: opacity;
    }

    .liquid-wave-canvas {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      z-index: 2;
      visibility: hidden;
      pointer-events: none;
      display: block;
    }

    .intro-scene-fixed-layer {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      height: 100dvh;
      z-index: 40;
      overflow: hidden;
      contain: layout paint;
      pointer-events: none;

      &.hidden-after-exit {
        visibility: hidden;
        pointer-events: none !important;
        opacity: 0;
      }
    }

    .intro-scroll-track-spacer {
      width: 100%;
      height: 100vh;
      min-height: 850px;
      pointer-events: none;
    }

    .luxury-content-wrapper {
      position: relative;
      width: 100%;
      min-height: 100vh;
      z-index: 20;
      box-sizing: border-box;
      pointer-events: none;
      visibility: hidden;

      &.visible {
        visibility: visible;
      }

      &.interactive {
        pointer-events: auto;
      }
    }
  `]
})
export class InvitationHomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('waveCanvas') waveCanvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('settledPeachLayer') settledPeachRef?: ElementRef<HTMLDivElement>;

  readonly isScrollUnlocked = signal<boolean>(false);
  readonly scrollY = signal<number>(0);
  readonly scrollVelocity = signal<number>(0);

  private ngZone = inject(NgZone);
  private scrollUnlisten: (() => void) | null = null;
  private resizeUnlisten: (() => void) | null = null;

  private waveCtx: CanvasRenderingContext2D | null = null;
  private waveRafId: number | null = null;
  private waveWidth = 0;
  private waveHeight = 0;
  private waveDpr = 1;
  private smoothedWaveP = 0;
  private targetWaveP = 0;
  private waveVelocityImpulse = 0;
  private texturePattern: CanvasPattern | null = null;

  private readonly ROLL_3_4_Y = 380;
  private readonly EXIT_END_Y = 850;

  readonly scrollRoll = computed(() => {
    const y = this.scrollY();
    if (y <= 0) return 0;
    if (y < this.ROLL_3_4_Y) {
      return (y / this.ROLL_3_4_Y) * 0.75;
    }
    if (y >= this.EXIT_END_Y) {
      return 1.0;
    }
    const phase2Progress = (y - this.ROLL_3_4_Y) / (this.EXIT_END_Y - this.ROLL_3_4_Y);
    return 0.75 + (phase2Progress * 0.25);
  });

  readonly exitProgress = computed(() => {
    const y = this.scrollY();
    if (y <= this.ROLL_3_4_Y) return 0;
    if (y >= this.EXIT_END_Y) return 1;
    return (y - this.ROLL_3_4_Y) / (this.EXIT_END_Y - this.ROLL_3_4_Y);
  });

  readonly detailsProgress = computed(() => {
    const y = this.scrollY();
    if (y <= this.ROLL_3_4_Y) return 0;
    if (y >= this.EXIT_END_Y) return 1;
    return (y - this.ROLL_3_4_Y) / (this.EXIT_END_Y - this.ROLL_3_4_Y);
  });

  readonly TRANSITION_START_Y = 170;
  readonly TRANSITION_END_Y = 860;

  readonly peachTransitionProgress = computed(() => {
    const y = this.scrollY();
    if (y <= this.TRANSITION_START_Y) return 0;
    if (y >= this.TRANSITION_END_Y) return 1;
    const t = (y - this.TRANSITION_START_Y) / (this.TRANSITION_END_Y - this.TRANSITION_START_Y);
    return t * t * t * (t * (t * 6 - 15) + 10);
  });

  readonly peachSettled = computed(() => this.peachTransitionProgress() >= 0.99);

  readonly detailsRevealOpacity = computed(() => {
    const p = this.peachTransitionProgress();
    if (p <= 0.42) return 0;
    if (p >= 0.88) return 1;
    const t = (p - 0.42) / 0.46;
    return +(t * t * (3 - 2 * t)).toFixed(3);
  });

  readonly detailsVisible = computed(() => this.isScrollUnlocked());
  readonly detailsInteractive = computed(() => this.isScrollUnlocked() && this.scrollY() > 420);

  readonly ropeProgress = computed(() => {
    const y = this.scrollY();
    if (y <= 180) return 0;
    if (y >= this.ROLL_3_4_Y) return 1;
    return (y - 180) / (this.ROLL_3_4_Y - 180);
  });

  private lastScrollY = 0;
  private lastScrollTime = 0;

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      this.ngZone.runOutsideAngular(() => {
        let isRafScheduled = false;
        let latestScrollY = 0;

        const onScroll = () => {
          if (!this.isScrollUnlocked()) return;
          latestScrollY = window.scrollY;

          // Update wave target immediately outside Angular for zero-latency fluid response
          const nextTarget = this.computeTransitionP(latestScrollY);
          const scrollDy = latestScrollY - this.lastScrollY;
          this.targetWaveP = nextTarget;
          this.waveVelocityImpulse = Math.max(-1.6, Math.min(1.6, this.waveVelocityImpulse + scrollDy * 0.015));

          if (this.shouldRunWaveLoop() && this.waveRafId === null) {
            this.startWaveLoop();
          }

          if (!isRafScheduled) {
            isRafScheduled = true;
            requestAnimationFrame(() => {
              isRafScheduled = false;
              this.scrollY.set(latestScrollY);

              const now = performance.now();
              const dt = Math.max(16, now - this.lastScrollTime);
              const rawDy = latestScrollY - this.lastScrollY;
              const instantVel = Math.max(-50, Math.min(50, (rawDy / dt) * 60));
              const prevVel = this.scrollVelocity();
              const smoothedVel = prevVel + (instantVel - prevVel) * 0.45;
              this.scrollVelocity.set(Math.abs(smoothedVel) < 0.1 ? 0 : smoothedVel);

              this.lastScrollY = latestScrollY;
              this.lastScrollTime = now;
            });
          }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        this.scrollUnlisten = () => window.removeEventListener('scroll', onScroll);
      });
    }
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;

    this.ngZone.runOutsideAngular(() => {
      this.setupWaveCanvas();
      this.loadSeamlessPaperPattern();

      const onResize = () => {
        this.setupWaveCanvas();
        if (this.shouldRunWaveLoop() && this.waveRafId === null) {
          this.startWaveLoop();
        }
      };

      window.addEventListener('resize', onResize, { passive: true });
      this.resizeUnlisten = () => window.removeEventListener('resize', onResize);

      if (window.scrollY > 0) {
        this.targetWaveP = this.computeTransitionP(window.scrollY);
        this.smoothedWaveP = this.targetWaveP;
        this.syncLayersForProgress(this.smoothedWaveP);
        if (this.shouldRunWaveLoop()) {
          this.startWaveLoop();
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.scrollUnlisten) {
      this.scrollUnlisten();
    }
    if (this.resizeUnlisten) {
      this.resizeUnlisten();
    }
    if (this.waveRafId !== null) {
      cancelAnimationFrame(this.waveRafId);
      this.waveRafId = null;
    }
  }

  onSceneCompleted(): void {
    this.isScrollUnlocked.set(true);
  }

  private computeTransitionP(y: number): number {
    if (y <= this.TRANSITION_START_Y) return 0;
    if (y >= this.TRANSITION_END_Y) return 1;
    const t = (y - this.TRANSITION_START_Y) / (this.TRANSITION_END_Y - this.TRANSITION_START_Y);
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private shouldRunWaveLoop(): boolean {
    return (
      this.targetWaveP > 0.001 ||
      this.smoothedWaveP > 0.001
    ) && !(this.targetWaveP >= 0.998 && this.smoothedWaveP >= 0.996);
  }

  private setupWaveCanvas(): void {
    const canvas = this.waveCanvasRef?.nativeElement;
    if (!canvas) return;
    this.waveWidth = window.innerWidth;
    this.waveHeight = window.innerHeight;
    // Cap DPR cleanly at 1.75 for 60 FPS butter-smooth performance even on budget mobile GPUs
    this.waveDpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(this.waveWidth * this.waveDpr);
    canvas.height = Math.round(this.waveHeight * this.waveDpr);
    this.waveCtx = canvas.getContext('2d', { alpha: true });
  }

  private loadSeamlessPaperPattern(): void {
    const img = new Image();
    img.src = '/assets/images/seamless-card-texture.webp';
    img.onload = () => {
      if (this.waveCtx) {
        const pattern = this.waveCtx.createPattern(img, 'repeat');
        if (pattern && typeof DOMMatrix !== 'undefined' && img.naturalWidth > 0) {
          const scale = 380 / img.naturalWidth;
          pattern.setTransform(new DOMMatrix().scale(scale, scale));
        }
        this.texturePattern = pattern;
      }
    };
  }

  private syncLayersForProgress(p: number): void {
    const canvas = this.waveCanvasRef?.nativeElement;
    const settled = this.settledPeachRef?.nativeElement;

    if (canvas) {
      canvas.style.visibility = p > 0.001 && p < 0.996 ? 'visible' : 'hidden';
    }

    if (settled) {
      if (p <= 0.85) {
        settled.style.opacity = '0';
        settled.style.visibility = 'hidden';
      } else if (p >= 0.99) {
        settled.style.opacity = '1';
        settled.style.visibility = 'visible';
      } else {
        settled.style.visibility = 'visible';
        settled.style.opacity = ((p - 0.85) / 0.14).toFixed(3);
      }
    }
  }

  private startWaveLoop(): void {
    if (this.waveRafId !== null) return;

    const frame = (now: number) => {
      // Smooth spring-like catchup toward scroll target
      this.smoothedWaveP += (this.targetWaveP - this.smoothedWaveP) * 0.14;
      this.waveVelocityImpulse *= 0.9;

      if (Math.abs(this.targetWaveP - this.smoothedWaveP) < 0.0008 && this.targetWaveP <= 0.001) {
        this.smoothedWaveP = 0;
      } else if (Math.abs(1 - this.smoothedWaveP) < 0.0015 && this.targetWaveP >= 0.998) {
        this.smoothedWaveP = 1;
      }

      this.syncLayersForProgress(this.smoothedWaveP);
      if (this.smoothedWaveP > 0.001 && this.smoothedWaveP < 0.996) {
        this.drawLiquidPeachWave(now * 0.001);
      }

      if (this.shouldRunWaveLoop()) {
        this.waveRafId = requestAnimationFrame(frame);
      } else {
        this.waveRafId = null;
      }
    };

    this.waveRafId = requestAnimationFrame(frame);
  }

  /**
   * Computes organic Nova-inspired fluid crest height Y at viewport horizontal coordinate x.
   */
  private sampleCrestY(x: number, w: number, h: number, p: number, t: number, surge: number): number {
    const u = x / Math.max(1, w);
    const baseLine = h + 90 - p * (h + 275);
    // Bell envelope peaks in the middle of the sweep, flat at extremes so entry/exit are effortless
    const bell = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI);
    const maxSwell = Math.min(w * 0.145, h * 0.125);
    const dynamicAmp = 18 + bell * maxSwell + Math.min(28, Math.abs(surge) * (w < 600 ? 10 : 18));

    // Graceful sweeping asymmetric liquid arch proportional on both mobile & desktop
    const domeCenter = 0.54 + Math.sin(t * 0.35 + p * 1.4) * 0.06;
    const gaussianDome = Math.exp(-Math.pow((u - domeCenter) / 0.38, 2)) * (dynamicAmp * 0.74);
    // Counter-traveling harmonic creates organic liquid motion across the ridge
    const flowHarmonic = Math.sin(u * Math.PI * 1.85 + t * 0.65 + p * 2.5) * (dynamicAmp * 0.24);
    // Fine capillary surface ripple
    const capillary = Math.cos(u * Math.PI * 3.6 - t * 1.1) * (3.5 * bell);

    return baseLine - gaussianDome + flowHarmonic + capillary;
  }

  private drawLiquidPeachWave(timeSec: number): void {
    const ctx = this.waveCtx;
    if (!ctx || this.waveWidth <= 0 || this.waveHeight <= 0) return;

    const w = this.waveWidth;
    const h = this.waveHeight;
    const p = this.smoothedWaveP;

    ctx.save();
    ctx.setTransform(this.waveDpr, 0, 0, this.waveDpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (p <= 0.001) {
      ctx.restore();
      return;
    }

    const segments = w > 900 ? 48 : 30;
    const stepX = w / segments;
    const crestXs: number[] = [];
    const crestYs: number[] = [];

    let minCrestY = h;
    for (let i = 0; i <= segments; i++) {
      const x = i * stepX;
      const y = this.sampleCrestY(x, w, h, p, timeSec, this.waveVelocityImpulse);
      crestXs.push(x);
      crestYs.push(y);
      if (y < minCrestY) minCrestY = y;
    }

    // Helper to trace the smooth curve along crest points using mid-point quadratic smoothing
    const traceCrestCurve = (yOffset = 0) => {
      ctx.moveTo(crestXs[0], crestYs[0] + yOffset);
      for (let i = 1; i < crestXs.length - 1; i++) {
        const xc = (crestXs[i] + crestXs[i + 1]) * 0.5;
        const yc = (crestYs[i] + crestYs[i + 1]) * 0.5 + yOffset;
        ctx.quadraticCurveTo(crestXs[i], crestYs[i] + yOffset, xc, yc);
      }
      ctx.lineTo(crestXs[crestXs.length - 1], crestYs[crestYs.length - 1] + yOffset);
    };

    // 1) Continuous Gaussian atmospheric peach bloom *above* the crest into espresso brown (zero banding!)
    if (minCrestY > -90 && minCrestY < h + 60) {
      ctx.save();
      ctx.beginPath();
      traceCrestCurve(0);
      ctx.shadowColor = 'rgba(244, 196, 158, 0.85)';
      ctx.shadowBlur = 42;
      ctx.shadowOffsetY = -8;
      ctx.strokeStyle = 'rgba(255, 226, 200, 0.42)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // 2) Volumetric Translucent-to-Opaque Peach Liquid Volume (clipped strictly below crest)
    ctx.save();
    ctx.beginPath();
    traceCrestCurve(0);
    ctx.lineTo(w, h + 10);
    ctx.lineTo(0, h + 10);
    ctx.closePath();
    ctx.clip();

    // Base warm translucent caramel-peach glaze that reveals espresso brown depth near the upper rim
    const rimStart = minCrestY;
    const baseGrad = ctx.createLinearGradient(0, rimStart, 0, Math.min(h + 80, rimStart + h * 0.65));
    baseGrad.addColorStop(0, 'rgba(164, 96, 58, 0.34)');
    baseGrad.addColorStop(0.22, 'rgba(210, 148, 108, 0.54)');
    baseGrad.addColorStop(0.50, 'rgba(238, 198, 170, 0.82)');
    baseGrad.addColorStop(0.80, 'rgba(247, 232, 220, 0.96)');
    baseGrad.addColorStop(1, '#f7f3ee');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, Math.max(0, rimStart - 10), w, h - Math.max(0, rimStart - 10) + 20);

    // Smooth Gaussian-feathered core peach fill following the wave curve (zero hard border or edge bleed)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-60, crestYs[0] + 62);
    for (let i = 1; i < crestXs.length - 1; i++) {
      const xc = (crestXs[i] + crestXs[i + 1]) * 0.5;
      const yc = (crestYs[i] + crestYs[i + 1]) * 0.5 + 62;
      ctx.quadraticCurveTo(crestXs[i], crestYs[i] + 62, xc, yc);
    }
    ctx.lineTo(w + 60, crestYs[crestYs.length - 1] + 62);
    ctx.lineTo(w + 60, h + 60);
    ctx.lineTo(-60, h + 60);
    ctx.closePath();
    ctx.filter = 'blur(34px)';
    ctx.fillStyle = '#f7f3ee';
    ctx.fill();
    ctx.restore();

    // Organic flowing silk / liquid caustics inside the peach volume
    const driftA = Math.sin(timeSec * 0.55 + p * 2.2) * (w * 0.08);
    const driftB = Math.cos(timeSec * 0.42 - p * 1.8) * (w * 0.1);
    const causticBaseY = Math.max(40, rimStart + 115);

    const drawCausticLobe = (cx: number, cy: number, rx: number, ry: number, innerColor: string, midColor: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / Math.max(1, rx));
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, innerColor);
      g.addColorStop(0.55, midColor);
      g.addColorStop(1, 'rgba(247, 243, 238, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // Soft warm cocoa-peach depth fold + glowing ivory-peach caustic highlights (like liquid silk currents)
    drawCausticLobe(
      w * 0.26 + driftA,
      causticBaseY + 70,
      w * 0.36,
      h * 0.26,
      'rgba(225, 175, 142, 0.32)',
      'rgba(234, 194, 165, 0.16)'
    );
    drawCausticLobe(
      w * 0.72 + driftB,
      causticBaseY + 35,
      w * 0.34,
      h * 0.24,
      'rgba(255, 249, 243, 0.58)',
      'rgba(250, 232, 215, 0.26)'
    );
    drawCausticLobe(
      w * 0.48 - driftA * 0.7,
      causticBaseY + h * 0.22,
      w * 0.44,
      h * 0.28,
      'rgba(243, 212, 189, 0.34)',
      'rgba(247, 229, 214, 0.14)'
    );

    // Seamless textured peach paper grain across the clipped wave (zero flat horizontal rect seam!)
    if (this.texturePattern) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = Math.min(0.82, Math.max(0.32, p * 0.85));
      ctx.fillStyle = this.texturePattern;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    ctx.restore(); // End wave body clip

    // 3) Soft Gaussian Sub-Surface Optical Glow (~18px beneath ridge for 3D curvature)
    if (minCrestY > -60 && minCrestY < h + 40) {
      ctx.save();
      ctx.beginPath();
      traceCrestCurve(18);
      ctx.shadowColor = 'rgba(255, 236, 218, 0.5)';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = 'rgba(255, 242, 228, 0.16)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();

      // 4) Main Feathered Luminous Meniscus Ridge Glow (Gaussian soft halo + crisp filament)
      ctx.save();
      ctx.beginPath();
      traceCrestCurve(0);
      const rimGlowGrad = ctx.createLinearGradient(0, 0, w, 0);
      rimGlowGrad.addColorStop(0, 'rgba(232, 178, 138, 0.08)');
      rimGlowGrad.addColorStop(0.2, 'rgba(246, 206, 174, 0.55)');
      rimGlowGrad.addColorStop(0.5, 'rgba(255, 238, 222, 0.78)');
      rimGlowGrad.addColorStop(0.8, 'rgba(246, 206, 174, 0.55)');
      rimGlowGrad.addColorStop(1, 'rgba(232, 178, 138, 0.08)');
      ctx.shadowColor = 'rgba(255, 226, 198, 0.85)';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = rimGlowGrad;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Razor-crisp pearl-champagne liquid highlight filament
      ctx.shadowBlur = 6;
      ctx.beginPath();
      traceCrestCurve(0);
      const sharpGrad = ctx.createLinearGradient(0, 0, w, 0);
      sharpGrad.addColorStop(0, 'rgba(255, 244, 232, 0.15)');
      sharpGrad.addColorStop(0.18, 'rgba(255, 245, 235, 0.88)');
      sharpGrad.addColorStop(0.52, 'rgba(255, 252, 248, 1)');
      sharpGrad.addColorStop(0.84, 'rgba(255, 245, 235, 0.85)');
      sharpGrad.addColorStop(1, 'rgba(255, 244, 232, 0.15)');
      ctx.strokeStyle = sharpGrad;
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }
}
