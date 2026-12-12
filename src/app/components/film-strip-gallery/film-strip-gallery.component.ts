import {
  Component,
  AfterViewInit,
  OnDestroy,
  Input,
  Output,
  EventEmitter,
  inject,
  signal,
  computed,
  ElementRef,
  ViewChild,
  NgZone,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';

export interface FilmFrameItem {
  id: number;
  src: string;
  videoSrc?: string;
  customImgUrl?: string;
  title: string;
  subtitle: string;
  chapter: string;
  tag: string;
  isoSpec: string;
  focusY: number;
}

const VERT_SHADER = `
  attribute vec2 aPos;
  uniform mediump float uAspect;
  uniform mediump float uIsMobile;
  uniform float uWavePhase;
  uniform float uWaveFlutter;
  uniform mediump float uMobileZoom;
  varying vec2 vMeshUv;
  varying vec3 vNormal;
  varying float vDepth;

  void main() {
    vMeshUv = aPos;
    float u = (aPos.x - 0.5) * 2.0; // -1.0 .. +1.0 across viewport
    float v = (aPos.y - 0.5) * 2.0; // -1.0 .. +1.0 height of film strip

    // Signature undulating S-wave curve matching 35mm celluloid ribbon physics
    float waveAmp = mix(0.24, 0.25, uIsMobile);
    float worldX = u * 2.35;
    float wY = sin(u * 2.65 - 0.45 + uWavePhase * 0.35) * (waveAmp + uWaveFlutter * 0.08)
             + cos(u * 1.35 + uWavePhase * 0.2) * 0.06;
    float wZ = sin(u * 2.15 + 0.9 - uWavePhase * 0.3) * 0.34
             - pow(abs(u), 2.1) * 0.38;

    // Slight gentle bank tilt along the curve tangent + realistic torsional twist
    float dYdu = cos(u * 2.65 - 0.45 + uWavePhase * 0.35) * 2.65 * (waveAmp + uWaveFlutter * 0.08)
               - sin(u * 1.35 + uWavePhase * 0.2) * 1.35 * 0.06;
    float dZdu = cos(u * 2.15 + 0.9 - uWavePhase * 0.3) * 2.15 * 0.34
               - 2.1 * pow(max(0.001, abs(u)), 1.1) * sign(u) * 0.38;

    float twist = sin(u * 2.2 - 0.3) * 0.19 + uWaveFlutter * sin(u * 3.0) * 0.07;

    float stripHalfH = mix(0.43 * uMobileZoom, 0.50, uIsMobile);
    vec3 pos = vec3(
      worldX * mix(uMobileZoom, 1.0, uIsMobile),
      wY * mix(uMobileZoom, 1.0, uIsMobile) + v * stripHalfH * cos(twist),
      wZ + v * stripHalfH * sin(twist) * 0.85
    );

    // Compute smooth analytic 3D surface normal for glossy acetate highlight
    vec3 tangentU = normalize(vec3(2.35, dYdu, dZdu));
    vec3 tangentV = normalize(vec3(0.0, cos(twist), sin(twist)));
    vNormal = normalize(cross(tangentU, tangentV));

    // Perspective projection: desktop fills widescreen, mobile keeps full S-curve visible across portrait width
    float camDist = 2.65;
    float persp = camDist / max(0.75, camDist - pos.z * 0.72);
    vDepth = persp;

    float desktopProjX = (pos.x / max(0.45, uAspect)) * 1.18 * persp;
    float desktopProjY = pos.y * 1.18 * persp;

    float mobileProjX = pos.x * 0.48 * persp;
    float mobileProjY = pos.y * 1.05 * persp;

    vec2 projected = mix(vec2(desktopProjX, desktopProjY), vec2(mobileProjX, mobileProjY), uIsMobile);

    gl_Position = vec4(projected, -pos.z * 0.1, 1.0);
  }
`;

const FRAG_SHADER = `
  precision mediump float;

  varying vec2 vMeshUv;
  varying vec3 vNormal;
  varying float vDepth;

  uniform float uScrollPos;
  uniform float uSlotBase;
  uniform float uFramePitch;
  uniform float uFrameCount;
  uniform float uTime;
  uniform mediump float uAspect;
  uniform mediump float uIsMobile;
  uniform float uFocusY[5];
  uniform float uImgAspect[5];
  uniform mediump float uMobileZoom;

  uniform sampler2D uSlotTex0;
  uniform sampler2D uSlotTex1;
  uniform sampler2D uSlotTex2;
  uniform sampler2D uSlotTex3;
  uniform sampler2D uSlotTex4;
  uniform sampler2D uMarkingsTex;

  // Signed distance to a rounded rectangle for crisp punched 35mm sprocket holes
  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  vec3 sampleSlotPhoto(int slotIdx, vec2 uv) {
    if (slotIdx == 0) return texture2D(uSlotTex0, uv).rgb;
    if (slotIdx == 1) return texture2D(uSlotTex1, uv).rgb;
    if (slotIdx == 2) return texture2D(uSlotTex2, uv).rgb;
    if (slotIdx == 3) return texture2D(uSlotTex3, uv).rgb;
    return texture2D(uSlotTex4, uv).rgb;
  }

  float getSlotFocusY(int slotIdx) {
    if (slotIdx == 0) return uFocusY[0];
    if (slotIdx == 1) return uFocusY[1];
    if (slotIdx == 2) return uFocusY[2];
    if (slotIdx == 3) return uFocusY[3];
    return uFocusY[4];
  }

  float getSlotImgAspect(int slotIdx) {
    if (slotIdx == 0) return uImgAspect[0];
    if (slotIdx == 1) return uImgAspect[1];
    if (slotIdx == 2) return uImgAspect[2];
    if (slotIdx == 3) return uImgAspect[3];
    return uImgAspect[4];
  }

  void main() {
    float xCentered = (vMeshUv.x - 0.5) * 2.0; // -1 .. 1
    // Map world horizontal coordinate into continuous frame coordinate centered on uScrollPos
    float filmU = (xCentered * 2.35 * mix(uMobileZoom, 1.0, uIsMobile)) / uFramePitch + uScrollPos + 0.5;
    float v = vMeshUv.y; // 0 bottom .. 1 top

    // Taper smoothly beyond film roll ends (-0.55 .. 7.55)
    float rollMask = smoothstep(-0.62, -0.46, filmU) * (1.0 - smoothstep(uFrameCount + 0.46, uFrameCount + 0.62, filmU));
    // Soft translucent mist fade on left & right film curls
    float leftFade = uIsMobile > 0.5 ? smoothstep(-0.98, -0.76, xCentered) : smoothstep(-0.99, -0.82, xCentered);
    float rightFade = uIsMobile > 0.5 ? (1.0 - smoothstep(0.76, 0.98, xCentered)) : (1.0 - smoothstep(0.95, 1.0, xCentered));
    float masterAlpha = rollMask * leftFade * rightFade;
    if (masterAlpha < 0.01) discard;

    float frameIdxF = floor(filmU);
    float localU = fract(filmU);

    // Aspect-corrected razor-clean rounded 35mm sprocket perforations (8 holes per frame pitch)
    float perfCellU = fract(localU * 8.0) - 0.5;
    float topHoleDist = sdRoundBox(vec2(perfCellU * 0.18, v - 0.902), vec2(0.044, 0.036), 0.009);
    float botHoleDist = sdRoundBox(vec2(perfCellU * 0.18, v - 0.098), vec2(0.044, 0.036), 0.009);
    float holeDist = min(topHoleDist, botHoleDist);

    // Cut out crisp anti-aliased perforations showing cream backdrop straight through without stair-stepping
    float holeAlpha = smoothstep(-0.004, 0.004, holeDist);
    if (holeAlpha < 0.01) discard;
    float holeBevel = (1.0 - smoothstep(0.0, 0.008, holeDist)) * holeAlpha;

    // Celluloid Acetate Lighting & Specular Sheen
    vec3 N = normalize(vNormal);
    vec3 L = normalize(vec3(0.32, 0.72, 0.85));
    vec3 V = normalize(vec3(0.0, 0.0, 1.0));
    vec3 H = normalize(L + V);

    float diff = max(dot(N, L), 0.0);
    float spec = pow(max(dot(N, H), 0.0), 34.0);
    float broadSheen = pow(max(dot(N, H), 0.0), 6.0);

    vec3 acetateBase = vec3(0.11, 0.105, 0.108)
                     + vec3(0.095, 0.092, 0.09) * broadSheen
                     + vec3(0.22, 0.215, 0.21) * spec
                     + vec3(0.14) * holeBevel;

    // Sample baked crisp film markings overlay atlas across 12 film slots (-1 .. 10)
    float atlasSlot = clamp(frameIdxF + 1.0, 0.0, 11.0);
    vec2 markUv = vec2((atlasSlot + localU) / 12.0, 1.0 - v);
    vec4 markSample = texture2D(uMarkingsTex, markUv);
    vec3 filmBorderColor = mix(acetateBase, markSample.rgb, markSample.a * 0.92);

    // Picture gate window bounds
    float gateU = smoothstep(0.028, 0.036, localU) * (1.0 - smoothstep(0.964, 0.972, localU));
    float gateV = smoothstep(0.162, 0.172, v) * (1.0 - smoothstep(0.828, 0.838, v));
    float inWindow = gateU * gateV;

    bool isValidFrame = (frameIdxF >= 0.0 && frameIdxF < uFrameCount);

    vec3 outColor = filmBorderColor;

    if (inWindow > 0.001 && isValidFrame) {
      int relSlot = int(clamp(floor(frameIdxF - uSlotBase + 0.5), 0.0, 4.0));

      // Normalized UV inside picture frame [0..1]
      float winU = clamp((localU - 0.032) / 0.936, 0.0, 1.0);
      float winV = clamp((v - 0.167) / 0.666, 0.0, 1.0);

      // Aspect-fit cover mapping so portrait photos & landscape reels frame cleanly
      float winAspect = 1.24;
      float imgAsp = getSlotImgAspect(relSlot);
      float fY = getSlotFocusY(relSlot);

      vec2 imgUv = vec2(winU, 1.0 - winV);
      vec3 rawCol = vec3(0.08);
      if (imgAsp < winAspect) {
        // Portrait photo: aspect-fill crop vertically centered near fY
        float visibleH = imgAsp / winAspect;
        imgUv.y = mix(0.0, 1.0 - visibleH, fY) + imgUv.y * visibleH;
        rawCol = sampleSlotPhoto(relSlot, clamp(imgUv, 0.004, 0.996));
      } else {
        // Widescreen 16:9 reel: full horizontal preserve with subtle dark cinema matte bars
        float vidH = winAspect / imgAsp;
        float padY = (1.0 - vidH) * 0.5;
        float inMatte = smoothstep(padY - 0.008, padY + 0.008, imgUv.y) * (1.0 - smoothstep(1.0 - padY - 0.008, 1.0 - padY + 0.008, imgUv.y));
        vec2 fitUv = vec2(imgUv.x, clamp((imgUv.y - padY) / max(0.01, vidH), 0.004, 0.996));
        rawCol = mix(vec3(0.055, 0.052, 0.052), sampleSlotPhoto(relSlot, fitUv), inMatte);
      }

      // Gradual Center-of-Attraction Color <-> Silver-Halide Black & White Transition!
      float distFromCenter = abs(frameIdxF - uScrollPos);
      float colorFactor = 1.0 - smoothstep(0.16, 0.82, distFromCenter);

      // Silver-halide monochrome conversion with subtle film S-curve contrast
      float luma = dot(rawCol, vec3(0.299, 0.587, 0.114));
      float mono = smoothstep(0.04, 0.96, luma * 0.96 + 0.02);
      vec3 bwCol = vec3(mono) * vec3(0.99, 0.985, 0.965);

      // Warm vibrant Kodak color grade when active center of attraction
      vec3 vividCol = clamp(rawCol * 1.04 - 0.015, 0.0, 1.0);
      vec3 graded = mix(bwCol, vividCol, colorFactor);

      // Subtle glossy acetate specular sheen acrosscurved photo window
      graded += vec3(0.045) * broadSheen + vec3(0.06) * spec;

      // Crisp inner film rebate hairline shadow
      float rebateDark = mix(0.88, 1.0, smoothstep(0.032, 0.055, localU) * (1.0 - smoothstep(0.945, 0.968, localU)));
      graded *= rebateDark;

      outColor = mix(filmBorderColor, graded, inWindow);
    } else if (inWindow > 0.001 && !isValidFrame) {
      // Unexposed dark translucent film leader end
      vec3 leaderCol = vec3(0.55, 0.53, 0.50) * 0.45 + vec3(0.15) * broadSheen;
      outColor = mix(filmBorderColor, leaderCol, inWindow * 0.72);
    }

    // Smooth anti-aliased edge on top & bottom film strip trim & sprocket cutouts
    float topBotEdge = smoothstep(0.0, 0.012, v) * smoothstep(1.0, 0.988, v);
    gl_FragColor = vec4(outColor, masterAlpha * topBotEdge * holeAlpha);
  }
`;

@Component({
  selector: 'app-film-strip-gallery',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #stageWrap
      class="film-strip-viewport"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerUp($event)"
      (click)="onStageClick($event)"
      aria-label="Interactive 35mm Film Strip Photo Gallery"
    >
      <!-- Full-bleed WebGL 3D Undulating Film Strip Canvas -->
      <canvas #filmCanvas class="film-webgl-canvas"></canvas>

      <!-- Soft Subtle Ground Shadow Band beneath Wavy Strip -->
      <div class="strip-floor-shadow" aria-hidden="true"></div>

      <!-- Accessible HTML Fallback Grid if WebGL Unavailable -->
      @if (webglUnavailable()) {
        <div class="fallback-strip-row">
          @for (f of frames; track f.id; let i = $index) {
            <button
              type="button"
              class="fallback-frame-btn"
              [class.active]="activeIndex() === i"
              (click)="selectFrame(i)"
            >
              <img [src]="f.customImgUrl || f.src" [alt]="f.title" />
              <span>{{ f.title }}</span>
            </button>
          }
        </div>
      }

      <!-- Tap-for-sound helper if browser blocked unmuted autoplay on reel entry -->
      @if (videoSoundPrompt()) {
        <button
          type="button"
          class="reel-sound-pill"
          (click)="unmuteActiveVideo(); $event.stopPropagation()"
        >
          <span>&#9835; Tap for Reel Audio</span>
        </button>
      }

      <!-- Holmchrome-inspired Minimal Telemetry Footer -->
      <div #hudFooter class="film-hud-footer">
        <div class="hud-left">
          <span class="hud-index">{{ paddedIndex() }} / {{ paddedTotal() }}</span>
          <span class="hud-sep">&bull;</span>
          <span class="hud-title">{{ activeFrame().title }}</span>
        </div>

        <p class="hud-mobile-subtitle">{{ activeFrame().subtitle }}</p>

        <div class="hud-dots" aria-label="Select frame">
          @for (f of frames; track f.id; let i = $index) {
            <button
              type="button"
              class="hud-dot-btn"
              [class.active]="activeIndex() === i"
              [class.is-reel]="!!f.videoSrc"
              (click)="requestJumpToFrame(i); $event.stopPropagation()"
              [attr.aria-label]="'View frame ' + (i + 1) + ': ' + f.title"
            >
              <span class="dot-core"></span>
            </button>
          }
        </div>

        <div class="hud-right">
          <span>{{ activeFrame().isoSpec }}</span>
        </div>
      </div>

      <div #gestureHint class="film-gesture-hint" aria-hidden="true">
        <span>SCROLL OR SWIPE FILM</span>
        <span class="hint-sep">&bull;</span>
        <span>TAP CENTER TO INSPECT</span>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .film-strip-viewport {
      position: relative;
      width: 100vw;
      margin-left: calc(50% - 50vw);
      margin-right: calc(50% - 50vw);
      height: clamp(390px, 60vh, 570px);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      user-select: none;
      touch-action: pan-y;
      cursor: grab;

      &:active {
        cursor: grabbing;
      }
    }

    .film-webgl-canvas {
      position: relative;
      width: 100%;
      height: 100%;
      display: block;
      z-index: 2;
    }

    .strip-floor-shadow {
      position: absolute;
      bottom: clamp(46px, 8vh, 72px);
      left: 8%;
      right: 8%;
      height: 26px;
      background: radial-gradient(ellipse 65% 50% at 50% 50%, rgba(28, 22, 18, 0.16), transparent 72%);
      pointer-events: none;
      z-index: 1;
    }

    .fallback-strip-row {
      position: absolute;
      inset: 24px 16px 68px;
      display: flex;
      gap: 14px;
      overflow-x: auto;
      align-items: center;
      z-index: 4;

      .fallback-frame-btn {
        flex: 0 0 240px;
        border: 8px solid #1b1b1d;
        border-radius: 6px;
        background: #1b1b1d;
        padding: 0;
        overflow: hidden;
        filter: grayscale(1);
        transition: filter 0.4s ease, transform 0.3s ease;

        &.active {
          filter: grayscale(0);
          transform: scale(1.04);
        }

        img {
          width: 100%;
          height: 220px;
          object-fit: cover;
          display: block;
        }

        span {
          display: block;
          padding: 6px 8px;
          color: #efe6d8;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }
      }
    }

    /* Crisp Holmchrome-Inspired Telemetry Bar */
    .film-hud-footer {
      position: relative;
      z-index: 5;
      width: min(1220px, calc(100vw - 36px));
      margin-top: -12px;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 12px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: clamp(10px, 1.1vw, 11.5px);
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: rgba(20, 17, 15, 0.72);
    }

    .hud-left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      .hud-index {
        color: #14110f;
        font-weight: 700;
      }

      .hud-sep {
        opacity: 0.4;
      }
    }

    .hud-dots {
      display: inline-flex;
      align-items: center;
      gap: 6px;

      .hud-dot-btn {
        width: 20px;
        height: 20px;
        padding: 0;
        border: none;
        background: transparent;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        .dot-core {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgba(20, 17, 15, 0.25);
          transition: transform 0.25s ease, background-color 0.25s ease, width 0.25s ease;
        }

        &.is-reel .dot-core {
          background: rgba(158, 47, 36, 0.45);
        }

        &.active .dot-core {
          width: 16px;
          border-radius: 999px;
          background: #14110f;
        }

        &.is-reel.active .dot-core {
          background: #9e2f24;
        }
      }
    }

    .reel-sound-pill {
      position: relative;
      z-index: 6;
      margin-bottom: 10px;
      padding: 6px 14px;
      border-radius: 999px;
      border: 1px solid rgba(158, 47, 36, 0.45);
      background: rgba(20, 17, 15, 0.9);
      color: #efe6d8;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 8px 20px rgba(20, 17, 15, 0.22);
      transition: transform 0.2s ease, background-color 0.2s ease;

      &:hover {
        transform: translateY(-1px);
        background: #9e2f24;
      }
    }

    .hud-right {
      text-align: right;
      white-space: nowrap;
      color: rgba(20, 17, 15, 0.62);
    }

    .hud-mobile-subtitle {
      display: none;
      margin: 0;
      font-family: var(--font-sans);
      font-size: 12px;
      font-weight: 500;
      letter-spacing: 0.02em;
      text-transform: none;
      color: rgba(20, 17, 15, 0.62);
    }

    .film-gesture-hint {
      position: relative;
      z-index: 5;
      margin-top: 8px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: rgba(20, 17, 15, 0.45);

      .hint-sep {
        opacity: 0.5;
      }
    }

    @media (max-width: 720px) {
      .film-strip-viewport {
        height: auto;
        padding: 4px 0 4px;
      }

      .film-webgl-canvas {
        height: clamp(290px, 44dvh, 385px);
      }

      .strip-floor-shadow {
        bottom: 92px;
        left: 12%;
        right: 12%;
        height: 20px;
      }

      .film-hud-footer {
        grid-template-columns: 1fr;
        justify-items: center;
        text-align: center;
        gap: 6px;
        margin-top: 2px;
        font-size: 11px;
      }

      .hud-mobile-subtitle {
        display: block;
      }

      .hud-dots {
        gap: 4px;

        .hud-dot-btn {
          width: 24px;
          height: 24px;
        }
      }

      .hud-right {
        display: none;
      }

      .film-gesture-hint {
        margin-top: 4px;
        font-size: 9px;
        letter-spacing: 0.16em;
      }
    }
  `]
})
export class FilmStripGalleryComponent implements AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);

  @Input({ required: true }) frames: FilmFrameItem[] = [];
  @Input() set progress(val: number) {
    const clamped = Math.max(0, Math.min(1, val));
    const maxIdx = Math.max(1, this.frames.length - 1);
    this.scrollFrameTarget = clamped * maxIdx;
    this.syncScrollTarget(1.35);
  }
  @Input() set revealProgress(val: number) {
    const clamped = Math.max(0, Math.min(1, val));
    if (Math.abs(clamped - this.revealP) < 0.0005) return;
    this.revealP = clamped;
    this.syncScrollTarget(1.05);
  }

  @Input() set lightboxPaused(val: boolean) {
    this.isLightboxPaused = val;
    this.syncActiveMediaPlayback();
  }

  @Output() readonly frameClicked = new EventEmitter<FilmFrameItem>();
  @Output() readonly jumpToFrame = new EventEmitter<number>();
  @Output() readonly videoPlaybackChange = new EventEmitter<boolean>();

  @ViewChild('filmCanvas') private canvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('stageWrap') private stageWrapRef?: ElementRef<HTMLElement>;
  @ViewChild('hudFooter') private hudFooterRef?: ElementRef<HTMLElement>;
  @ViewChild('gestureHint') private gestureHintRef?: ElementRef<HTMLElement>;

  readonly webglUnavailable = signal<boolean>(false);
  readonly activeIndex = signal<number>(0);
  readonly videoSoundPrompt = signal<boolean>(false);

  readonly activeFrame = computed(() => {
    const list = this.frames;
    if (!list || list.length === 0) {
      return {
        id: 1,
        src: '',
        title: 'THE COUPLE',
        subtitle: '',
        chapter: '',
        tag: '',
        isoSpec: 'ISO 400 • F/2.8',
        focusY: 0.35
      } as FilmFrameItem;
    }
    return list[Math.min(list.length - 1, Math.max(0, this.activeIndex()))];
  });

  readonly paddedIndex = computed(() => String(this.activeIndex() + 1).padStart(2, '0'));
  readonly paddedTotal = computed(() => String(Math.max(1, this.frames.length)).padStart(2, '0'));

  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private photoTextures: Array<WebGLTexture | null> = [];
  private videoEls = new Map<number, HTMLVideoElement>();
  private videoLastTime = new Map<number, number>();
  private markingsTex: WebGLTexture | null = null;
  private imgAspects: number[] = [];

  private isLightboxPaused = false;
  private activePlayingVideoIdx: number | null = null;

  private uLocAspect: WebGLUniformLocation | null = null;
  private uLocIsMobile: WebGLUniformLocation | null = null;
  private uLocWavePhase: WebGLUniformLocation | null = null;
  private uLocWaveFlutter: WebGLUniformLocation | null = null;
  private uLocMobileZoom: WebGLUniformLocation | null = null;
  private uLocScrollPos: WebGLUniformLocation | null = null;
  private uLocSlotBase: WebGLUniformLocation | null = null;
  private uLocFramePitch: WebGLUniformLocation | null = null;
  private uLocFrameCount: WebGLUniformLocation | null = null;
  private uLocTime: WebGLUniformLocation | null = null;
  private uLocFocusY: WebGLUniformLocation | null = null;
  private uLocImgAspect: WebGLUniformLocation | null = null;

  private vw = 1280;
  private vh = 520;
  private dpr = 1;
  private resizeObserver: ResizeObserver | null = null;
  private resizeUnlisten: (() => void) | null = null;
  private rafId: number | null = null;
  private lastTickMs = 0;

  // Real spring-damper physics state for celluloid film strip motion (starts peeking on right edge to unreel on scroll)
  private scrollFrameTarget = 0;
  private revealP = 0;
  private targetScrollPos = -1.71;
  private currentScrollPos = -1.71;
  private springVel = 0;
  private wavePhase = 0;
  private waveFlutter = 0;
  private scrollVelImpulse = 0;

  // Touch / Pointer horizontal drag physics
  private dragActive = false;
  private dragStartX = 0;
  private dragStartScrollPos = 0;
  private lastDragX = 0;
  private lastDragMs = 0;
  private dragMoved = false;
  private dragManualOverride = false;

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.initWebGLStrip();
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.resizeUnlisten) this.resizeUnlisten();
    this.teardownVideos();
  }

  // Re-upload custom image if user uploads inside lightbox
  refreshTextures(): void {
    if (!this.gl) return;
    this.frames.forEach((f, idx) => {
      if (!f.videoSrc) {
        this.loadPhotoTexture(idx, f.customImgUrl || f.src);
      }
    });
  }

  unmuteActiveVideo(): void {
    const idx = this.activePlayingVideoIdx ?? this.activeIndex();
    const vid = this.videoEls.get(idx);
    if (!vid) return;
    vid.muted = false;
    this.videoSoundPrompt.set(false);
    this.videoPlaybackChange.emit(true);
    vid.play().catch(() => {});
    this.ensureLoop();
  }

  requestJumpToFrame(index: number): void {
    this.dragManualOverride = false;
    this.jumpToFrame.emit(index);
    this.scrollFrameTarget = Math.max(0, Math.min(this.frames.length - 1, index));
    this.revealP = 1;
    this.syncScrollTarget(1.2);
  }

  selectFrame(idx: number): void {
    const item = this.frames[idx];
    if (item) {
      this.frameClicked.emit(item);
    }
  }

  onPointerDown(e: PointerEvent): void {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.dragActive = true;
    this.dragMoved = false;
    this.dragStartX = e.clientX;
    this.lastDragX = e.clientX;
    this.lastDragMs = performance.now();
    this.dragStartScrollPos = this.currentScrollPos;
  }

  onPointerMove(e: PointerEvent): void {
    if (!this.dragActive) return;
    const dx = e.clientX - this.dragStartX;
    if (Math.abs(dx) > 6) {
      this.dragMoved = true;
      this.dragManualOverride = true;
    }
    if (!this.dragMoved) return;

    const now = performance.now();
    const dt = Math.max(8, now - this.lastDragMs);
    const stepPx = e.clientX - this.lastDragX;
    const pixelsPerFrame = this.vw < 720 ? 220 : 340;
    const deltaFrames = -dx / pixelsPerFrame;
    const maxIdx = Math.max(0, this.frames.length - 1);

    this.scrollFrameTarget = Math.max(0, Math.min(maxIdx, this.dragStartScrollPos + deltaFrames));
    this.revealP = 1;
    this.targetScrollPos = this.scrollFrameTarget;
    this.scrollVelImpulse = Math.max(-2.5, Math.min(2.5, (-stepPx / dt) * 0.45));
    this.lastDragX = e.clientX;
    this.lastDragMs = now;
    this.ensureLoop();
  }

  onPointerUp(e: PointerEvent): void {
    if (!this.dragActive) return;
    this.dragActive = false;

    if (this.dragMoved) {
      const maxIdx = Math.max(0, this.frames.length - 1);
      // Soft magnetic snap to nearest full frame on finger release
      const projected = this.targetScrollPos + this.scrollVelImpulse * 0.35;
      const snappedIdx = Math.max(0, Math.min(maxIdx, Math.round(projected)));
      this.scrollFrameTarget = snappedIdx;
      this.targetScrollPos = snappedIdx;
      this.dragManualOverride = false;
      this.jumpToFrame.emit(snappedIdx);
      this.ensureLoop();
    }
  }

  onStageClick(e: MouseEvent): void {
    if (this.dragMoved) {
      this.dragMoved = false;
      return;
    }
    const target = e.target as HTMLElement | null;
    if (target?.closest('.hud-dots') || target?.closest('button')) return;

    // If strip is still peeking from the right side, clicking it reels Frame 01 cleanly to center
    if (this.revealP < 0.85) {
      this.requestJumpToFrame(0);
      return;
    }

    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);

    // Click center third -> unmute video if muted prompt active, else inspect frame in lightbox; click side frames -> jump!
    const current = this.activeIndex();
    if (relX < 0.30 && current > 0) {
      this.requestJumpToFrame(current - 1);
    } else if (relX > 0.70 && current < this.frames.length - 1) {
      this.requestJumpToFrame(current + 1);
    } else {
      if (this.videoSoundPrompt() && this.frames[current]?.videoSrc) {
        this.unmuteActiveVideo();
        return;
      }
      const frame = this.frames[current];
      if (frame) {
        this.frameClicked.emit(frame);
      }
    }
  }

  private syncScrollTarget(impulseScale: number): void {
    const easedReveal = 1 - Math.pow(1 - this.revealP, 2.4);
    const entrySpan = this.vw < 720 ? 1.29 : 1.71;
    const entryOffset = -(1 - easedReveal) * entrySpan;
    const nextTarget = this.scrollFrameTarget + entryOffset;
    const prev = this.targetScrollPos;
    this.targetScrollPos = nextTarget;
    this.scrollVelImpulse += (nextTarget - prev) * impulseScale;

    // Fade HUD subtitle/dots subtly as the undulating film settles into center frame
    const hudVis = Math.max(0.28, Math.min(1, 0.28 + this.revealP * 0.72));
    const hudY = ((1 - this.revealP) * 10).toFixed(1);
    const hudEl = this.hudFooterRef?.nativeElement;
    if (hudEl) {
      hudEl.style.opacity = hudVis.toFixed(3);
      hudEl.style.transform = `translate3d(0, ${hudY}px, 0)`;
    }
    const hintEl = this.gestureHintRef?.nativeElement;
    if (hintEl) {
      hintEl.style.opacity = hudVis.toFixed(3);
    }

    this.ensureLoop();
  }

  private ensureLoop(): void {
    if (this.rafId === null && this.gl) {
      this.ngZone.runOutsideAngular(() => {
        this.lastTickMs = performance.now();
        this.rafId = requestAnimationFrame(this.tick);
      });
    }
  }

  private readonly tick = (now: number): void => {
    this.rafId = null;
    const dt = Math.min(0.034, Math.max(0.004, (now - this.lastTickMs) / 1000));
    this.lastTickMs = now;

    // Realistic Stiffness-Damping Film Spool Spring Physics
    const stiffness = 68.0;
    const damping = 13.8;
    const force = (this.targetScrollPos - this.currentScrollPos) * stiffness;
    const dampingForce = this.springVel * damping;
    this.springVel += (force - dampingForce) * dt;
    this.currentScrollPos += this.springVel * dt;

    // Velocity feeds realistic undulating wave phase & celluloid flutter
    const speed = Math.abs(this.springVel) + Math.abs(this.scrollVelImpulse);
    this.wavePhase += (this.springVel * 1.45 + 0.25) * dt;
    this.waveFlutter += (Math.min(1.4, speed * 0.45) - this.waveFlutter) * Math.min(1, dt * 8.0);
    this.scrollVelImpulse *= Math.pow(0.84, dt * 60);

    const roundedActive = Math.max(0, Math.min(this.frames.length - 1, Math.round(this.currentScrollPos)));
    if (roundedActive !== this.activeIndex()) {
      this.ngZone.run(() => this.activeIndex.set(roundedActive));
    }

    this.syncActiveMediaPlayback();

    if (this.activePlayingVideoIdx !== null) {
      const activeVid = this.videoEls.get(this.activePlayingVideoIdx);
      if (activeVid && !activeVid.paused && activeVid.readyState >= 2) {
        const curT = activeVid.currentTime;
        if (this.videoLastTime.get(this.activePlayingVideoIdx) !== curT) {
          this.videoLastTime.set(this.activePlayingVideoIdx, curT);
          this.uploadVideoFrame(this.activePlayingVideoIdx, activeVid);
        }
      }
    }

    this.drawFrame(now * 0.001);

    const unsettled =
      this.dragActive ||
      (this.activePlayingVideoIdx !== null && !this.isLightboxPaused) ||
      Math.abs(this.targetScrollPos - this.currentScrollPos) > 0.0008 ||
      Math.abs(this.springVel) > 0.002 ||
      this.waveFlutter > 0.005;

    if (unsettled) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  };

  private initWebGLStrip(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: 'high-performance'
    });

    if (!gl) {
      this.webglUnavailable.set(true);
      return;
    }
    this.gl = gl;

    const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERT_SHADER);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SHADER);
    if (!vs || !fs) {
      this.webglUnavailable.set(true);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      this.webglUnavailable.set(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      this.webglUnavailable.set(true);
      return;
    }
    gl.useProgram(prog);
    this.program = prog;

    // Build dense smooth 180-column x 1-row ribbon grid mesh for fluid 3D curvature
    const segX = 180;
    const verts: number[] = [];
    for (let i = 0; i <= segX; i++) {
      const u = i / segX;
      verts.push(u, 0.0, u, 1.0);
    }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    // Uniform locations
    this.uLocAspect = gl.getUniformLocation(prog, 'uAspect');
    this.uLocIsMobile = gl.getUniformLocation(prog, 'uIsMobile');
    this.uLocWavePhase = gl.getUniformLocation(prog, 'uWavePhase');
    this.uLocWaveFlutter = gl.getUniformLocation(prog, 'uWaveFlutter');
    this.uLocMobileZoom = gl.getUniformLocation(prog, 'uMobileZoom');
    this.uLocScrollPos = gl.getUniformLocation(prog, 'uScrollPos');
    this.uLocSlotBase = gl.getUniformLocation(prog, 'uSlotBase');
    this.uLocFramePitch = gl.getUniformLocation(prog, 'uFramePitch');
    this.uLocFrameCount = gl.getUniformLocation(prog, 'uFrameCount');
    this.uLocTime = gl.getUniformLocation(prog, 'uTime');
    this.uLocFocusY = gl.getUniformLocation(prog, 'uFocusY');
    this.uLocImgAspect = gl.getUniformLocation(prog, 'uImgAspect');

    // Bind 5 sliding-window texture slots (TEXTURE0..4) + 1 markings atlas (TEXTURE5) = 6 total texture units
    for (let slot = 0; slot < 5; slot++) {
      gl.uniform1i(gl.getUniformLocation(prog, `uSlotTex${slot}`), slot);
    }

    // Load all frame photos/posters & initialize video elements for reels
    this.frames.forEach((item, idx) => {
      this.photoTextures[idx] = this.createPlaceholderTexture(gl);
      this.imgAspects[idx] = item.videoSrc ? 1.78 : 0.67;
      this.loadPhotoTexture(idx, item.customImgUrl || item.src);
      if (item.videoSrc) {
        this.initVideoFrame(idx, item.videoSrc);
      }
    });

    this.markingsTex = this.createMarkingsAtlasTexture(gl);
    gl.uniform1i(gl.getUniformLocation(prog, 'uMarkingsTex'), 5);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    this.measureStage();
    this.ngZone.runOutsideAngular(() => {
      const onResize = () => {
        this.measureStage();
        this.drawFrame(performance.now() * 0.001);
      };
      window.addEventListener('resize', onResize, { passive: true });
      this.resizeUnlisten = () => window.removeEventListener('resize', onResize);

      if (typeof ResizeObserver !== 'undefined' && this.stageWrapRef?.nativeElement) {
        this.resizeObserver = new ResizeObserver(() => {
          this.measureStage();
          this.drawFrame(performance.now() * 0.001);
        });
        this.resizeObserver.observe(this.stageWrapRef.nativeElement);
      }

      if (this.revealP === 0 && this.scrollFrameTarget === 0) {
        const initOffset = -(this.vw < 720 ? 1.29 : 1.71);
        this.currentScrollPos = initOffset;
        this.targetScrollPos = initOffset;
      }
      this.drawFrame(performance.now() * 0.001);
    });
  }

  private measureStage(): void {
    const canvas = this.canvasRef?.nativeElement;
    const wrap = this.stageWrapRef?.nativeElement;
    if (!canvas || !wrap || typeof window === 'undefined') return;

    const rect = canvas.getBoundingClientRect();
    this.vw = Math.max(300, Math.round(rect.width || wrap.clientWidth || window.innerWidth));
    this.vh = Math.max(260, Math.round(rect.height || 380));
    this.dpr = Math.min(window.devicePixelRatio || 1, this.vw < 768 ? 1.75 : 2);

    canvas.width = Math.round(this.vw * this.dpr);
    canvas.height = Math.round(this.vh * this.dpr);
    if (this.gl) {
      this.gl.viewport(0, 0, canvas.width, canvas.height);
    }
  }

  private drawFrame(timeSec: number): void {
    const gl = this.gl;
    const prog = this.program;
    if (!gl || !prog) return;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);

    const aspect = this.vw / Math.max(1, this.vh);
    const isMobile = this.vw < 720 ? 1.0 : 0.0;
    const mobileZoom = isMobile > 0.5 ? 1.0 : 1.04;
    const framePitch = isMobile > 0.5 ? 2.05 : 1.20;

    const slotBase = Math.max(0, Math.min(Math.max(0, this.frames.length - 5), Math.floor(this.currentScrollPos) - 2));

    gl.uniform1f(this.uLocAspect, aspect);
    gl.uniform1f(this.uLocIsMobile, isMobile);
    gl.uniform1f(this.uLocWavePhase, this.wavePhase);
    gl.uniform1f(this.uLocWaveFlutter, this.waveFlutter);
    gl.uniform1f(this.uLocMobileZoom, mobileZoom);
    gl.uniform1f(this.uLocScrollPos, this.currentScrollPos);
    gl.uniform1f(this.uLocSlotBase, slotBase);
    gl.uniform1f(this.uLocFramePitch, framePitch);
    gl.uniform1f(this.uLocFrameCount, Math.max(1, this.frames.length));
    gl.uniform1f(this.uLocTime, timeSec);

    const focusArr = new Float32Array(5);
    const aspectArr = new Float32Array(5);
    const maxFrameIdx = Math.max(0, this.frames.length - 1);
    for (let slot = 0; slot < 5; slot++) {
      const fIdx = Math.min(maxFrameIdx, slotBase + slot);
      focusArr[slot] = this.frames[fIdx]?.focusY ?? 0.35;
      aspectArr[slot] = this.imgAspects[fIdx] ?? 0.67;

      gl.activeTexture(gl.TEXTURE0 + slot);
      gl.bindTexture(gl.TEXTURE_2D, this.photoTextures[fIdx] || null);
    }
    gl.uniform1fv(this.uLocFocusY, focusArr);
    gl.uniform1fv(this.uLocImgAspect, aspectArr);

    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D, this.markingsTex);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 181 * 2);
  }

  private initVideoFrame(index: number, url: string): void {
    const vid = document.createElement('video');
    vid.src = url;
    vid.loop = true;
    vid.playsInline = true;
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', '');
    vid.preload = 'metadata';
    vid.crossOrigin = 'anonymous';
    vid.volume = 0.95;

    vid.addEventListener('loadeddata', () => {
      if (vid.videoWidth > 0 && vid.videoHeight > 0) {
        this.imgAspects[index] = vid.videoWidth / vid.videoHeight;
      }
      if (this.activePlayingVideoIdx === index) {
        this.uploadVideoFrame(index, vid);
      }
    });

    this.videoEls.set(index, vid);
  }

  private uploadVideoFrame(index: number, vid: HTMLVideoElement): void {
    const gl = this.gl;
    if (!gl || vid.readyState < 2) return;
    const tex = this.photoTextures[index] || gl.createTexture();
    this.photoTextures[index] = tex;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vid);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  private syncActiveMediaPlayback(): void {
    const centeredIdx = Math.max(0, Math.min(this.frames.length - 1, Math.round(this.currentScrollPos)));
    const closeToCenter = Math.abs(this.currentScrollPos - centeredIdx) < 0.42;
    const isVideoFrame = !!this.frames[centeredIdx]?.videoSrc;
    const desiredIdx = this.revealP >= 0.85 && closeToCenter && isVideoFrame && !this.isLightboxPaused ? centeredIdx : null;

    if (desiredIdx === this.activePlayingVideoIdx) return;

    if (this.activePlayingVideoIdx !== null) {
      const prevVid = this.videoEls.get(this.activePlayingVideoIdx);
      if (prevVid) {
        prevVid.pause();
      }
    }

    this.activePlayingVideoIdx = desiredIdx;

    if (desiredIdx !== null) {
      const vid = this.videoEls.get(desiredIdx);
      this.ngZone.run(() => this.videoPlaybackChange.emit(true));
      if (vid) {
        vid.muted = false;
        vid.loop = true;
        const p = vid.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            this.ngZone.run(() => this.videoSoundPrompt.set(false));
          }).catch(() => {
            // Browser requires user gesture before unmuted autoplay -> start visually & offer 1-tap audio pill
            vid.muted = true;
            vid.play().catch(() => {});
            this.ngZone.run(() => this.videoSoundPrompt.set(true));
          });
        }
      }
      this.ensureLoop();
    } else {
      this.ngZone.run(() => {
        this.videoSoundPrompt.set(false);
        this.videoPlaybackChange.emit(false);
      });
    }
  }

  private teardownVideos(): void {
    const hadActive = this.activePlayingVideoIdx !== null;
    this.activePlayingVideoIdx = null;
    this.videoEls.forEach((vid) => {
      try {
        vid.pause();
        vid.removeAttribute('src');
        vid.load();
      } catch {
        // ignore cleanup errors
      }
    });
    this.videoEls.clear();
    if (hadActive) {
      this.videoPlaybackChange.emit(false);
    }
  }

  private compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  private createPlaceholderTexture(gl: WebGLRenderingContext): WebGLTexture | null {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([36, 32, 30, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  private loadPhotoTexture(index: number, url: string): void {
    const gl = this.gl;
    if (!gl || !url) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!this.gl) return;
      this.imgAspects[index] = img.naturalWidth / Math.max(1, img.naturalHeight);
      const tex = this.photoTextures[index] || gl.createTexture();
      this.photoTextures[index] = tex;

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      this.drawFrame(performance.now() * 0.001);
    };
    img.src = url;
  }

  // Bakes authentic sharp Kodak/Holmchrome style film rail typography onto a single transparent atlas
  private createMarkingsAtlasTexture(gl: WebGLRenderingContext): WebGLTexture | null {
    const c = document.createElement('canvas');
    c.width = 3072;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, c.width, c.height);
      const slotW = c.width / 12; // Slots 0..11 map to frameIdx -1..10

      ctx.fillStyle = 'rgba(242, 236, 224, 0.9)';
      ctx.textBaseline = 'middle';

      for (let slot = 0; slot < 12; slot++) {
        const x0 = slot * slotW;
        const frameNum = 34 + slot;

        // Top rail emulsion stamps above sprockets
        ctx.font = '700 13px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText('AJITH & AMMU 400', x0 + 18, 12);
        ctx.fillText('AA-36', x0 + slotW - 58, 12);

        // Bottom rail frame counter stamps & tiny triangles
        ctx.fillText(`${frameNum}`, x0 + 26, 244);
        ctx.fillText(`▸`, x0 + 84, 244);
        ctx.fillText(`${frameNum}A`, x0 + slotW * 0.48, 244);
        ctx.fillText(`▸`, x0 + slotW - 34, 244);
      }
    }

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }
}
