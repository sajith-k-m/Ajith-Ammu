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
        #darkAtmosLayer
        class="dark-atmosphere-layer"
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
        #detailsWrapper
        class="luxury-content-wrapper"
        [class.visible]="isScrollUnlocked()"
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
      opacity: 0;
      will-change: opacity;

      &.visible {
        visibility: visible;
      }
    }
  `]
})
export class InvitationHomeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('darkAtmosLayer') darkAtmosRef?: ElementRef<HTMLDivElement>;
  @ViewChild('waveCanvas') waveCanvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('settledPeachLayer') settledPeachRef?: ElementRef<HTMLDivElement>;
  @ViewChild('detailsWrapper') detailsWrapperRef?: ElementRef<HTMLDivElement>;

  readonly isScrollUnlocked = signal<boolean>(false);
  readonly scrollY = signal<number>(0);
  readonly scrollVelocity = signal<number>(0);

  private ngZone = inject(NgZone);
  private scrollUnlisten: (() => void) | null = null;
  private resizeUnlisten: (() => void) | null = null;

  // Hardware-accelerated WebGL1 fragment shader engine (with 0-blur 2D canvas fallback)
  private gl: WebGLRenderingContext | null = null;
  private glProgram: WebGLProgram | null = null;
  private glTexture: WebGLTexture | null = null;
  private glHasTexture = 0;
  private uResLoc: WebGLUniformLocation | null = null;
  private uDprLoc: WebGLUniformLocation | null = null;
  private uTimeLoc: WebGLUniformLocation | null = null;
  private uPLoc: WebGLUniformLocation | null = null;
  private uSurgeLoc: WebGLUniformLocation | null = null;
  private uHasTexLoc: WebGLUniformLocation | null = null;

  private waveCtx2D: CanvasRenderingContext2D | null = null;
  private texturePattern2D: CanvasPattern | null = null;
  private waveRafId: number | null = null;
  private waveWidth = 0;
  private waveHeight = 0;
  private waveDpr = 1;
  private smoothedWaveP = 0;
  private targetWaveP = 0;
  private waveVelocityImpulse = 0;
  private lastWaveFrameMs = 0;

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

  readonly detailsVisible = computed(() => this.isScrollUnlocked());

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

          // Update wave target immediately outside Angular for zero-latency GPU shader response
          const nextTarget = this.computeTransitionP(latestScrollY);
          const scrollDy = latestScrollY - this.lastScrollY;
          this.targetWaveP = nextTarget;
          this.waveVelocityImpulse = Math.max(-1.4, Math.min(1.4, this.waveVelocityImpulse + scrollDy * 0.012));

          if (this.shouldRunWaveLoop() && this.waveRafId === null) {
            this.lastWaveFrameMs = performance.now();
            this.startWaveLoop();
          }

          if (!isRafScheduled) {
            isRafScheduled = true;
            requestAnimationFrame(() => {
              isRafScheduled = false;
              // Skip redundant Angular OnPush signal churn once scrolled cleanly past the intro letter
              if (latestScrollY <= 920 || this.lastScrollY <= 920) {
                this.scrollY.set(Math.min(latestScrollY, 920));

                const now = performance.now();
                const dt = Math.max(16, now - this.lastScrollTime);
                const rawDy = latestScrollY - this.lastScrollY;
                const instantVel = Math.max(-50, Math.min(50, (rawDy / dt) * 60));
                const prevVel = this.scrollVelocity();
                const smoothedVel = prevVel + (instantVel - prevVel) * 0.45;
                this.scrollVelocity.set(Math.abs(smoothedVel) < 0.1 ? 0 : smoothedVel);
                this.lastScrollTime = now;
              }
              this.lastScrollY = latestScrollY;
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
      this.initWaveRenderer();
      this.resizeWaveCanvas();
      this.loadSeamlessPaperTexture();

      const onResize = () => {
        this.resizeWaveCanvas();
        if (this.shouldRunWaveLoop() && this.waveRafId === null) {
          this.lastWaveFrameMs = performance.now();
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
          this.lastWaveFrameMs = performance.now();
          this.startWaveLoop();
        }
      } else {
        this.syncLayersForProgress(0);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.scrollUnlisten) this.scrollUnlisten();
    if (this.resizeUnlisten) this.resizeUnlisten();
    if (this.waveRafId !== null) {
      cancelAnimationFrame(this.waveRafId);
      this.waveRafId = null;
    }
    if (this.gl && this.glProgram) {
      this.gl.deleteProgram(this.glProgram);
      this.glProgram = null;
    }
    if (this.gl && this.glTexture) {
      this.gl.deleteTexture(this.glTexture);
      this.glTexture = null;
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
      (this.targetWaveP > 0.001 || this.smoothedWaveP > 0.001) &&
      !(this.targetWaveP >= 0.998 && this.smoothedWaveP >= 0.996)
    );
  }

  private initWaveRenderer(): void {
    const canvas = this.waveCanvasRef?.nativeElement;
    if (!canvas) return;

    // 1) Try ultra-fast WebGL1 hardware fragment shader (1 GPU quad, zero CPU blurs!)
    try {
      const gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        powerPreference: 'high-performance'
      }) as WebGLRenderingContext | null;

      if (gl && this.setupWebGLProgram(gl)) {
        this.gl = gl;
        return;
      }
    } catch {
      // Fallback cleanly to lightweight 0-blur 2D Canvas
    }

    this.waveCtx2D = canvas.getContext('2d', { alpha: true });
  }

  private setupWebGLProgram(gl: WebGLRenderingContext): boolean {
    const vsSrc = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      #ifdef GL_FRAGMENT_PRECISION_HIGH
        precision highp float;
      #else
        precision mediump float;
      #endif

      uniform vec2 u_res;
      uniform float u_dpr;
      uniform float u_time;
      uniform float u_p;
      uniform float u_surge;
      uniform float u_hasTex;
      uniform sampler2D u_tex;

      void main() {
        float fragX = gl_FragCoord.x / u_dpr;
        float yPx = u_res.y - (gl_FragCoord.y / u_dpr);
        float u = clamp(fragX / max(1.0, u_res.x), 0.0, 1.0);
        float p = clamp(u_p, 0.0, 1.0);

        if (p <= 0.001) {
          gl_FragColor = vec4(0.0);
          return;
        }

        float baseLine = u_res.y + 90.0 - p * (u_res.y + 275.0);
        float bell = sin(p * 3.14159265);
        float maxSwell = min(u_res.x * 0.145, u_res.y * 0.125);
        float surgeCap = min(26.0, abs(u_surge) * (u_res.x < 600.0 ? 10.0 : 18.0));
        float amp = 18.0 + bell * maxSwell + surgeCap;

        float domeCenter = 0.54 + sin(u_time * 0.35 + p * 1.4) * 0.06;
        float domeDiff = (u - domeCenter) / 0.38;
        float gaussianDome = exp(-domeDiff * domeDiff) * (amp * 0.74);
        float flowHarmonic = sin(u * 3.14159265 * 1.85 + u_time * 0.65 + p * 2.5) * (amp * 0.24);
        float capillary = cos(u * 3.14159265 * 3.6 - u_time * 1.1) * (3.5 * bell);
        float crestY = baseLine - gaussianDome + flowHarmonic + capillary;

        float d = yPx - crestY;
        float edgeMask = smoothstep(0.0, 0.18, u) * smoothstep(1.0, 0.82, u);

        // Soft Gaussian warm peach mist above the crest
        float halo = exp(-max(0.0, -d) * 0.048) * step(d, 0.0) * 0.34 * (0.45 + 0.55 * edgeMask);
        vec3 haloCol = vec3(0.98, 0.80, 0.64);

        // Luminous warm apricot-peach lip blending seamlessly into #f7f3ee peach paper
        float bodyMask = smoothstep(-1.1, 1.1, d);
        float depthT = smoothstep(0.0, 92.0, max(0.0, d));
        float bodyAlpha = mix(0.74, 1.0, depthT);

        vec3 colRim = vec3(0.86, 0.60, 0.44);
        vec3 colMid = vec3(0.96, 0.84, 0.74);
        vec3 colCore = vec3(0.9686, 0.9529, 0.9333);

        vec3 bodyCol = mix(colRim, colMid, smoothstep(0.0, 0.42, depthT));
        bodyCol = mix(bodyCol, colCore, smoothstep(0.28, 1.0, depthT));

        // Soft organic liquid silk caustics below crest
        float foldA = sin(u * 4.2 + u_time * 0.55 + p * 2.1 + max(0.0, d) * 0.005);
        float foldB = cos(u * 5.6 - u_time * 0.42 - p * 1.7 + max(0.0, d) * 0.006);
        float caustic = (foldA + foldB) * 0.5 * smoothstep(22.0, 140.0, max(0.0, d)) * (1.0 - smoothstep(0.86, 1.0, p));
        bodyCol += vec3(0.026, 0.019, 0.014) * caustic;

        if (u_hasTex > 0.5) {
          vec2 texUv = fract(vec2(fragX, yPx) / 380.0);
          vec3 texCol = texture2D(u_tex, texUv).rgb;
          float grainBlend = smoothstep(16.0, 96.0, max(0.0, d)) * clamp(p * 0.92, 0.28, 0.86);
          bodyCol = mix(bodyCol, bodyCol * (texCol / colCore), grainBlend);
        }

        vec3 finalRgb = mix(haloCol, bodyCol, bodyMask);
        float finalAlpha = mix(halo, bodyAlpha, bodyMask);

        // Luminous meniscus ridge & subtle optical curvature highlight
        float sharpRidge = exp(-(d * d) / 4.2) * (0.20 + 0.80 * edgeMask);
        float softRidge = exp(-(d * d) / 46.0) * (0.26 + 0.44 * edgeMask);
        float subFold = exp(-((d - 18.0) * (d - 18.0)) / 92.0) * 0.22 * edgeMask * step(0.0, d);

        finalRgb = mix(finalRgb, vec3(1.0, 0.968, 0.935), clamp(softRidge * 0.65 + subFold, 0.0, 0.85));
        finalRgb = mix(finalRgb, vec3(1.0, 0.988, 0.972), clamp(sharpRidge, 0.0, 1.0));
        finalAlpha = max(finalAlpha, clamp(softRidge * 0.65 + sharpRidge, 0.0, 1.0));

        gl_FragColor = vec4(finalRgb, clamp(finalAlpha, 0.0, 1.0));
      }
    `;

    const compile = (type: number, src: string): WebGLShader | null => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    if (!prog) return false;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return false;
    }

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    this.glProgram = prog;
    this.uResLoc = gl.getUniformLocation(prog, 'u_res');
    this.uDprLoc = gl.getUniformLocation(prog, 'u_dpr');
    this.uTimeLoc = gl.getUniformLocation(prog, 'u_time');
    this.uPLoc = gl.getUniformLocation(prog, 'u_p');
    this.uSurgeLoc = gl.getUniformLocation(prog, 'u_surge');
    this.uHasTexLoc = gl.getUniformLocation(prog, 'u_hasTex');
    const uTexLoc = gl.getUniformLocation(prog, 'u_tex');
    gl.uniform1i(uTexLoc, 0);

    return true;
  }

  private resizeWaveCanvas(): void {
    const canvas = this.waveCanvasRef?.nativeElement;
    if (!canvas) return;
    this.waveWidth = window.innerWidth || 1280;
    this.waveHeight = window.innerHeight || 800;
    // Shader samples continuously per pixel: 1.5x max DPR gives crisp edges + locked 60/120 FPS on low-spec phones
    this.waveDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(this.waveWidth * this.waveDpr);
    canvas.height = Math.round(this.waveHeight * this.waveDpr);
    if (this.gl) {
      this.gl.viewport(0, 0, canvas.width, canvas.height);
    }
  }

  private loadSeamlessPaperTexture(): void {
    const img = new Image();
    img.src = '/assets/images/seamless-card-texture.webp';
    img.onload = () => {
      if (this.gl) {
        const gl = this.gl;
        const tex = gl.createTexture();
        if (tex) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          this.glTexture = tex;
          this.glHasTexture = 1;
        }
      } else if (this.waveCtx2D) {
        const pattern = this.waveCtx2D.createPattern(img, 'repeat');
        if (pattern && typeof DOMMatrix !== 'undefined' && img.naturalWidth > 0) {
          const scale = 380 / img.naturalWidth;
          pattern.setTransform(new DOMMatrix().scale(scale, scale));
        }
        this.texturePattern2D = pattern;
      }
    };
  }

  private syncLayersForProgress(p: number): void {
    const dark = this.darkAtmosRef?.nativeElement;
    const canvas = this.waveCanvasRef?.nativeElement;
    const settled = this.settledPeachRef?.nativeElement;
    const details = this.detailsWrapperRef?.nativeElement;

    if (dark) {
      dark.style.visibility = p >= 0.99 ? 'hidden' : 'visible';
    }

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

    if (details) {
      const revOp = p <= 0.42 ? 0 : p >= 0.88 ? 1 : (p - 0.42) / 0.46;
      const eased = revOp * revOp * (3 - 2 * revOp);
      details.style.opacity = eased.toFixed(3);
      details.style.pointerEvents = p > 0.35 ? 'auto' : 'none';
    }
  }

  private startWaveLoop(): void {
    if (this.waveRafId !== null) return;

    const frame = (now: number) => {
      const dtMs = Math.min(34, Math.max(6, now - this.lastWaveFrameMs));
      this.lastWaveFrameMs = now;

      // Frame-rate independent exponential smoothing
      const alpha = 1 - Math.pow(1 - 0.16, dtMs / 16);
      this.smoothedWaveP += (this.targetWaveP - this.smoothedWaveP) * alpha;
      this.waveVelocityImpulse *= Math.pow(0.88, dtMs / 16);

      if (Math.abs(this.targetWaveP - this.smoothedWaveP) < 0.0008 && this.targetWaveP <= 0.001) {
        this.smoothedWaveP = 0;
      } else if (Math.abs(1 - this.smoothedWaveP) < 0.0015 && this.targetWaveP >= 0.998) {
        this.smoothedWaveP = 1;
      }

      this.syncLayersForProgress(this.smoothedWaveP);
      if (this.smoothedWaveP > 0.001 && this.smoothedWaveP < 0.996) {
        if (this.gl) {
          this.renderWebGLWave(now * 0.001);
        } else {
          this.drawFastCanvas2DFallback(now * 0.001);
        }
      }

      if (this.shouldRunWaveLoop()) {
        this.waveRafId = requestAnimationFrame(frame);
      } else {
        this.waveRafId = null;
      }
    };

    this.waveRafId = requestAnimationFrame(frame);
  }

  private renderWebGLWave(timeSec: number): void {
    const gl = this.gl;
    if (!gl || !this.glProgram) return;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(this.uResLoc, this.waveWidth, this.waveHeight);
    gl.uniform1f(this.uDprLoc, this.waveDpr);
    gl.uniform1f(this.uTimeLoc, timeSec);
    gl.uniform1f(this.uPLoc, this.smoothedWaveP);
    gl.uniform1f(this.uSurgeLoc, this.waveVelocityImpulse);
    gl.uniform1f(this.uHasTexLoc, this.glHasTexture);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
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

  private drawFastCanvas2DFallback(timeSec: number): void {
    const ctx = this.waveCtx2D;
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

    const segments = w > 900 ? 40 : 24;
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

    const traceCrestCurve = () => {
      ctx.moveTo(crestXs[0], crestYs[0]);
      for (let i = 1; i < crestXs.length - 1; i++) {
        const xc = (crestXs[i] + crestXs[i + 1]) * 0.5;
        const yc = (crestYs[i] + crestYs[i + 1]) * 0.5;
        ctx.quadraticCurveTo(crestXs[i], crestYs[i], xc, yc);
      }
      ctx.lineTo(crestXs[crestXs.length - 1], crestYs[crestXs.length - 1]);
    };

    ctx.save();
    ctx.beginPath();
    traceCrestCurve();
    ctx.lineTo(w, h + 10);
    ctx.lineTo(0, h + 10);
    ctx.closePath();
    ctx.clip();

    const bodyGrad = ctx.createLinearGradient(0, minCrestY, 0, Math.min(h + 60, minCrestY + 180));
    bodyGrad.addColorStop(0, 'rgba(182, 110, 68, 0.42)');
    bodyGrad.addColorStop(0.35, 'rgba(235, 194, 162, 0.85)');
    bodyGrad.addColorStop(1, '#f7f3ee');
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(0, Math.max(0, minCrestY - 10), w, h + 20);

    if (this.texturePattern2D) {
      ctx.globalAlpha = Math.min(0.85, Math.max(0.25, p * 0.85));
      ctx.fillStyle = this.texturePattern2D;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();

    ctx.beginPath();
    traceCrestCurve();
    ctx.strokeStyle = 'rgba(255, 248, 240, 0.9)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.restore();
  }
}
