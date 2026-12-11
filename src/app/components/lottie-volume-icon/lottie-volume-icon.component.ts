import {
  Component,
  AfterViewInit,
  OnDestroy,
  input,
  effect,
  inject,
  ViewChild,
  ElementRef,
  NgZone,
  ChangeDetectionStrategy
} from '@angular/core';
import lottie, { AnimationItem } from 'lottie-web/build/player/lottie_light';
import { VOLUME_TOGGLE_LOTTIE } from './volume-toggle.data';

@Component({
  selector: 'app-lottie-volume-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span #host class="lottie-vol-host" [style.width.px]="size()" [style.height.px]="size()" aria-hidden="true"></span>`,
  styles: [`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .lottie-vol-host {
      display: inline-block;
      line-height: 0;
    }

    :host ::ng-deep svg {
      width: 100% !important;
      height: 100% !important;
      display: block;
    }
  `]
})
export class LottieVolumeIconComponent implements AfterViewInit, OnDestroy {
  readonly muted = input<boolean>(false);
  readonly size = input<number>(20);

  @ViewChild('host') private hostRef?: ElementRef<HTMLElement>;
  private readonly ngZone = inject(NgZone);
  private anim: AnimationItem | null = null;
  private lastMuted: boolean | null = null;

  constructor() {
    effect(() => {
      const isMuted = this.muted();
      if (!this.anim) return;
      if (this.lastMuted === isMuted) return;

      const prev = this.lastMuted;
      this.lastMuted = isMuted;

      this.ngZone.runOutsideAngular(() => {
        if (!this.anim) return;
        if (prev === null) {
          this.anim.goToAndStop(isMuted ? 34 : 0, true);
        } else if (isMuted) {
          this.anim.setSpeed(1.25);
          this.anim.playSegments([0, 34], true);
        } else {
          this.anim.setSpeed(1.25);
          this.anim.playSegments([34, 81], true);
        }
      });
    });
  }

  ngAfterViewInit(): void {
    const container = this.hostRef?.nativeElement;
    if (!container || typeof window === 'undefined') return;

    this.ngZone.runOutsideAngular(() => {
      const data = typeof structuredClone === 'function'
        ? structuredClone(VOLUME_TOGGLE_LOTTIE)
        : JSON.parse(JSON.stringify(VOLUME_TOGGLE_LOTTIE));

      this.anim = lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        animationData: data
      });

      const initialMuted = this.muted();
      this.lastMuted = initialMuted;
      this.anim.goToAndStop(initialMuted ? 34 : 0, true);
    });
  }

  ngOnDestroy(): void {
    if (this.anim) {
      this.anim.destroy();
      this.anim = null;
    }
  }
}
