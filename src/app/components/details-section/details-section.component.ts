import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  inject,
  signal,
  computed,
  input,
  HostListener,
  ChangeDetectionStrategy,
  ViewChild,
  ElementRef,
  NgZone
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { INVITE_CONFIG } from '../../invite.config';
import { CelebrationAudioService } from '../../services/celebration-audio.service';
import { SaveTheDatePhoneComponent } from '../save-the-date-phone/save-the-date-phone.component';

interface PhotoItem {
  id: number;
  title: string;
  subtitle: string;
  placeholderTag: string;
  src?: string;
  objectPosition?: string;
  customImgUrl?: string;
  aspect: 'portrait' | 'landscape' | 'square';
}

@Component({
  selector: 'app-details-section',
  standalone: true,
  imports: [CommonModule, RouterLink, SaveTheDatePhoneComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="luxury-details-container" aria-label="Event Details, Countdown & Gallery">

      <!-- Ambient Audio Controller Pill (Top Floating) -->
      <div class="audio-control-bar">
        <button
          type="button"
          class="audio-toggle-btn"
          data-audio-toggle
          [class.playing]="!isAudioMuted()"
          (click)="toggleAudio()"
          aria-label="Toggle ambient wedding melody"
        >
          <div class="sound-wave" aria-hidden="true">
            <span class="bar bar-1"></span>
            <span class="bar bar-2"></span>
            <span class="bar bar-3"></span>
            <span class="bar bar-4"></span>
          </div>
          <span class="audio-label">{{ isAudioMuted() ? 'Play Celebration Melody' : 'Mute Celebration Melody' }}</span>
        </button>

        <a routerLink="/photos" class="photos-nav-pill" aria-label="Open Photos Page">
          <span class="aperture-dot" aria-hidden="true"></span>
          <span>Photos Gallery</span>
          <span class="arrow">&rarr;</span>
        </a>
      </div>

      <!-- Section 1: Royal Monogram & Greeting -->
      <header class="royal-header reveal-item">
        <div
          class="monogram-crest"
          (mousemove)="onCrestMouseMove($event, crestRef)"
          (mouseleave)="onCrestMouseLeave(crestRef)"
          #crestRef
        >
          <img
            src="assets/images/logo-crest.webp"
            alt="Ajith &amp; Ammu Royal Monogram Crest"
            width="136"
            height="136"
            class="crest-logo-img"
            decoding="async"
          />
        </div>

        <p class="family-invitation">Together with our families, we invite you to celebrate</p>
        <h1 class="couple-title shiny-text blur-text-reveal">Ajith &amp; Ammu</h1>
        <p class="wedding-tagline">A celebration of eternal love, quiet laughter &amp; two hearts becoming one</p>

        <div class="ornate-gold-divider" aria-hidden="true">
          <span class="divider-line"></span>
          <svg viewBox="0 0 24 24" class="divider-diamond">
            <polygon points="12,2 22,12 12,22 2,12" fill="url(#crestGoldGrad)" />
            <circle cx="12" cy="12" r="3" fill="#12080a" />
          </svg>
          <span class="divider-line"></span>
        </div>
      </header>

      <!-- Scroll-Driven Save The Date Phone Showcase (before Countdown) -->
      <app-save-the-date-phone />

      <!-- Section 2: Redesigned Royal Astrological Chronometer -->
      <div
        class="chronometer-card reveal-item cathedral-arch-card spotlight-card"
        (mousemove)="onCardTilt($event, chronometerRef)"
        (mouseleave)="onCardLeave(chronometerRef)"
        #chronometerRef
      >
        <!-- ReactBits Spotlight, Glare & Border Beam -->
        <div class="card-spotlight-layer" aria-hidden="true"></div>
        <div class="card-glare-overlay" aria-hidden="true"></div>
        <div class="border-beam-ring" aria-hidden="true"></div>
        <div class="card-shimmer-highlight" aria-hidden="true"></div>
        
        <div class="chronometer-switcher" role="tablist" aria-label="Choose event countdown">
          <button
            type="button"
            role="tab"
            class="chronometer-tab"
            [class.active]="activeCountdownEvent() === 'wedding'"
            [attr.aria-selected]="activeCountdownEvent() === 'wedding'"
            (click)="selectCountdownEvent('wedding')"
          >
            <span class="tab-dot"></span>
            <span>Wedding &bull; Apr 4</span>
          </button>
          <button
            type="button"
            role="tab"
            class="chronometer-tab"
            [class.active]="activeCountdownEvent() === 'reception'"
            [attr.aria-selected]="activeCountdownEvent() === 'reception'"
            (click)="selectCountdownEvent('reception')"
          >
            <span class="tab-dot"></span>
            <span>Reception &bull; Apr 7</span>
          </button>
        </div>

        <div class="chronometer-badge">
          <span class="badge-dot"></span>
          <span>{{ activeCountdownEvent() === 'wedding' ? 'Auspicious Muhurtham Countdown' : 'Grand Reception Countdown' }}</span>
          <span class="badge-dot"></span>
        </div>

        <h2 class="chronometer-heading shiny-text">
          {{ activeCountdownEvent() === 'wedding' ? 'Counting Down To Our Forever' : 'Counting Down To Reception' }}
        </h2>
        <p class="chronometer-date-str">
          <span class="date-ornament">✦</span>
          @if (activeCountdownEvent() === 'wedding') {
            Sunday, April 4, 2027 &bull; Kottarakkara, Kerala
          } @else {
            Wednesday, April 7, 2027 &bull; Kottivattath Meethal, Omassery, Kozhikode
          }
          <span class="date-ornament">✦</span>
        </p>

        <!-- 4 Grand Architectural Cathedral Arch Dials -->
        <div class="dials-grid" [class.dial-switching]="isCountdownSwitching()" role="timer" aria-live="polite">
          
          <!-- Days Arch Dial -->
          <div
            class="dial-box cathedral-arch-dial spotlight-card"
            (mousemove)="onDialTilt($event, d1)"
            (mouseleave)="onDialLeave(d1)"
            #d1
          >
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="arch-apex-crest" aria-hidden="true">✦</div>
            <div class="dial-inner">
              <span class="dial-num shiny-gold-num">{{ pad(days()) }}</span>
              <span class="dial-unit-tag">DAYS</span>
            </div>
            <div class="arch-gold-trim" aria-hidden="true"></div>
          </div>

          <div class="dial-separator" aria-hidden="true">✦</div>

          <!-- Hours Arch Dial -->
          <div
            class="dial-box cathedral-arch-dial spotlight-card"
            (mousemove)="onDialTilt($event, d2)"
            (mouseleave)="onDialLeave(d2)"
            #d2
          >
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="arch-apex-crest" aria-hidden="true">✦</div>
            <div class="dial-inner">
              <span class="dial-num shiny-gold-num">{{ pad(hours()) }}</span>
              <span class="dial-unit-tag">HOURS</span>
            </div>
            <div class="arch-gold-trim" aria-hidden="true"></div>
          </div>

          <div class="dial-separator" aria-hidden="true">✦</div>

          <!-- Minutes Arch Dial -->
          <div
            class="dial-box cathedral-arch-dial spotlight-card"
            (mousemove)="onDialTilt($event, d3)"
            (mouseleave)="onDialLeave(d3)"
            #d3
          >
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="arch-apex-crest" aria-hidden="true">✦</div>
            <div class="dial-inner">
              <span class="dial-num shiny-gold-num">{{ pad(minutes()) }}</span>
              <span class="dial-unit-tag">MINUTES</span>
            </div>
            <div class="arch-gold-trim" aria-hidden="true"></div>
          </div>

          <div class="dial-separator" aria-hidden="true">✦</div>

          <!-- Seconds Arch Dial (Living Heartbeat Pulse) -->
          <div
            class="dial-box cathedral-arch-dial seconds-box spotlight-card"
            (mousemove)="onDialTilt($event, d4)"
            (mouseleave)="onDialLeave(d4)"
            #d4
          >
            <div class="card-spotlight-layer" aria-hidden="true"></div>
            <div class="arch-apex-crest pulse-crest" aria-hidden="true">✦</div>
            <div class="dial-inner">
              <span class="dial-num shiny-gold-num seconds-pulse">{{ pad(seconds()) }}</span>
              <span class="dial-unit-tag seconds-tag">SECONDS</span>
            </div>
            <div class="seconds-halo-rings" aria-hidden="true"></div>
            <div class="arch-gold-trim" aria-hidden="true"></div>
          </div>

        </div>

        <div class="calendar-action-bar">
          <div class="star-border-btn-wrap">
            <div class="star-border-beam" aria-hidden="true"></div>
            <button
              type="button"
              class="calendar-btn star-border-btn specular-btn"
              (click)="addToCalendar()"
              (mousemove)="onBtnMouseMove($event, calBtnRef)"
              (mouseleave)="onBtnMouseLeave(calBtnRef)"
              #calBtnRef
            >
              <div class="btn-shine-sweep" aria-hidden="true"></div>
              <svg viewBox="0 0 24 24" class="cal-icon" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span>{{ activeCountdownEvent() === 'wedding' ? 'Save Wedding Date to Calendar' : 'Save Reception Date to Calendar' }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- ReactBits Kinetic ScrollVelocity Royal Silk Ribbon Banner -->
      <div class="royal-velocity-ribbon-stage" aria-hidden="true">
        <div class="ribbon-glow-line top-line"></div>
        
        <div class="velocity-track track-1">
          <div class="track-inner">
            <span class="ribbon-phrase">✦ AJITH &amp; AMMU ✦ WEDDING APRIL 4, KOTTARAKKARA ✦ RECEPTION APRIL 7, OMASSERY, KOZHIKODE ✦ A CELEBRATION OF ETERNAL LOVE ✦ ശുഭ മുഹൂർത്തം ✦</span>
            <span class="ribbon-phrase">✦ AJITH &amp; AMMU ✦ WEDDING APRIL 4, KOTTARAKKARA ✦ RECEPTION APRIL 7, OMASSERY, KOZHIKODE ✦ A CELEBRATION OF ETERNAL LOVE ✦ ശുഭ മുഹൂർത്തം ✦</span>
          </div>
        </div>

        <div class="velocity-track track-2">
          <div class="track-inner">
            <span class="ribbon-phrase sub-phrase">🕊️ WITH ROYAL BLESSINGS ✦ ST. PAUL'S AUDITORIUM ✦ KOTTIVATTATH MEETHAL ✦ TWO CITIES, TWO CELEBRATIONS ✦ ETERNAL DEVOTION ✦</span>
            <span class="ribbon-phrase sub-phrase">🕊️ WITH ROYAL BLESSINGS ✦ ST. PAUL'S AUDITORIUM ✦ KOTTIVATTATH MEETHAL ✦ TWO CITIES, TWO CELEBRATIONS ✦ ETERNAL DEVOTION ✦</span>
          </div>
        </div>

        <div class="ribbon-glow-line bottom-line"></div>
      </div>

      <!-- Section 3: Ceremony & Reception Venues -->
      <div #venuesGridRef class="action-suite-grid reveal-item" [class.is-revealed]="venuesVisible()">

        <!-- Cathedral Sanctuary Venue & Navigation Card -->
        <div
          class="suite-card venue-suite-card cathedral-venue-card spotlight-card"
          (mousemove)="onCardTilt($event, venueRef)"
          (mouseleave)="onCardLeave(venueRef)"
          #venueRef
        >
          <!-- ReactBits Spotlight & Glare Layers -->
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div class="card-glare-overlay" aria-hidden="true"></div>

          <!-- Gilded Royal Kerala Wedding Mandapam Pavilion Artwork -->
          <div class="venue-facade-banner" aria-hidden="true">
            <svg viewBox="0 0 280 90" class="venue-facade-svg">
              <!-- Tiered Sloping Kerala Mandapam Roof Canopy -->
              <path d="M52 38 L140 16 L228 38 Z" fill="rgba(223, 178, 93, 0.10)" stroke="url(#crestGoldGrad)" stroke-width="1.2" stroke-linejoin="round" />
              <path d="M26 46 L254 46 L246 38 L34 38 Z" fill="rgba(223, 178, 93, 0.08)" stroke="url(#crestGoldGrad)" stroke-width="1.1" stroke-linejoin="round" />
              <!-- Ornamental Diamond Finial (No Cross) -->
              <polygon points="140,6 144,11 140,16 136,11" fill="#dfb25d" />
              <!-- Fluted Banquet Hall Pillars -->
              <rect x="44" y="46" width="8" height="38" rx="1" fill="rgba(223, 178, 93, 0.14)" stroke="url(#crestGoldGrad)" stroke-width="0.9" />
              <rect x="92" y="46" width="7" height="38" rx="1" fill="rgba(223, 178, 93, 0.10)" stroke="url(#crestGoldGrad)" stroke-width="0.8" />
              <rect x="181" y="46" width="7" height="38" rx="1" fill="rgba(223, 178, 93, 0.10)" stroke="url(#crestGoldGrad)" stroke-width="0.8" />
              <rect x="228" y="46" width="8" height="38" rx="1" fill="rgba(223, 178, 93, 0.14)" stroke="url(#crestGoldGrad)" stroke-width="0.9" />
              <!-- Central Ornate Mandapam Arch & Floral Garland Swags -->
              <path d="M116 84 L116 62 C116 49 164 49 164 62 L164 84" fill="rgba(150, 96, 26, 0.14)" stroke="url(#crestGoldGrad)" stroke-width="1.2" />
              <path d="M52 50 Q72 62 92 50 M99 50 Q140 65 181 50 M188 50 Q208 62 228 50" fill="none" stroke="#d89c45" stroke-width="1.3" stroke-dasharray="2.2 2.2" />
              <!-- Hanging Ornamental Bells / Pearl Drops -->
              <circle cx="72" cy="58" r="2.2" fill="#dfb25d" />
              <circle cx="140" cy="60" r="2.6" fill="#dfb25d" />
              <circle cx="208" cy="58" r="2.2" fill="#dfb25d" />
              <!-- Platform Steps -->
              <line x1="20" y1="84" x2="260" y2="84" stroke="url(#crestGoldGrad)" stroke-width="1.3" />
              <line x1="30" y1="88" x2="250" y2="88" stroke="url(#crestGoldGrad)" stroke-width="0.8" opacity="0.65" />
            </svg>
          </div>

          <div class="suite-badge gold-badge">
            <svg viewBox="0 0 24 24" class="badge-icon" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
            <span>Ceremony Venue</span>
          </div>

          <h3 class="suite-title shiny-text">St. Paul's Auditorium</h3>
          <p class="suite-venue-address">Puthoor, Kottarakkara &bull; Kollam District, Kerala</p>
          <p class="suite-desc">Auspicious ceremony at 10:15 AM followed by grand traditional Kerala Sadhya feast.</p>

          <!-- Auspicious Schedule & Highlights -->
          <div class="venue-highlights-pill-box">
            <div class="venue-hl-row">
              <span class="hl-badge">10:15 AM</span>
              <span class="hl-desc">Sacred Thali Kettu &amp; Wedding Muhurtham</span>
            </div>
            <div class="venue-hl-row">
              <span class="hl-badge">SANCTUARY</span>
              <span class="hl-desc">Main Central Auditorium &bull; AC Banquet</span>
            </div>
          </div>

          <!-- Stylized Mini Venue Map Preview Card -->
          <div class="venue-mini-map-preview">
            <div class="map-bg-pattern" aria-hidden="true"></div>
            <div class="map-compass-badge">
              <span class="compass-symbol">🧭</span>
              <span class="compass-coords">Kottarakkara, Kollam</span>
            </div>
            <div class="map-live-beacon">
              <span class="beacon-wave wave-1"></span>
              <span class="beacon-wave wave-2"></span>
              <span class="beacon-pin-head">📍</span>
            </div>
            <div class="map-caption">
              <strong>St. Paul's Auditorium</strong> &bull; Ample parking &amp; highway access
            </div>
          </div>

          <div class="venue-action-row">
            <div class="star-border-btn-wrap">
              <div class="star-border-beam" aria-hidden="true"></div>
              <a
                [href]="mapsUrl()"
                target="_blank"
                rel="noopener noreferrer"
                class="primary-venue-btn specular-btn"
                (mousemove)="onBtnMouseMove($event, venueBtnRef)"
                (mouseleave)="onBtnMouseLeave(venueBtnRef)"
                #venueBtnRef
              >
                <div class="btn-shine-sweep" aria-hidden="true"></div>
                <svg viewBox="0 0 24 24" class="nav-icon" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                </svg>
                <span>Navigate in Google Maps</span>
              </a>
            </div>

            <button type="button" class="copy-address-btn" (click)="copyAddress()">
              <span>{{ addressCopied() ? '✓ Address Copied!' : 'Copy Venue Address' }}</span>
            </button>
          </div>
        </div>

        <!-- Reception Venue Card: Groom's Residence (Kottivattath Meethal, Omassery) -->
        <div
          class="suite-card venue-suite-card reception-venue-card spotlight-card"
          (mousemove)="onCardTilt($event, receptionVenueRef)"
          (mouseleave)="onCardLeave(receptionVenueRef)"
          #receptionVenueRef
        >
          <!-- ReactBits Spotlight & Glare Layers -->
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div class="card-glare-overlay" aria-hidden="true"></div>

          <!-- Animated Kerala Tharavadu Courtyard Canopy & Swaying Brass Hanging Lamps Artwork -->
          <div class="venue-facade-banner reception-facade-banner" aria-hidden="true">
            <svg viewBox="0 0 280 96" class="venue-facade-svg">
              <!-- Traditional Nalukettu / Tharavadu Tiered Sloping Roof -->
              <path d="M40 40 L140 14 L240 40 Z" fill="rgba(223, 178, 93, 0.12)" stroke="url(#crestGoldGrad)" stroke-width="1.2" stroke-linejoin="round" />
              <path d="M62 28 L140 8 L218 28" fill="none" stroke="url(#crestGoldGrad)" stroke-width="0.9" opacity="0.7" />
              <!-- Carved Peak Mucukuda Finial -->
              <polygon points="140,3 144,8 140,13 136,8" fill="#dfb25d" />
              <!-- Draped Courtyard Festoons / Warm Fairy String Lights -->
              <path d="M48 42 Q94 58 140 44 Q186 58 232 42" fill="none" stroke="#d89c45" stroke-width="1.2" stroke-dasharray="2.5 2.5" />
              <circle cx="71" cy="49" r="2.1" fill="#ffe699" class="fairy-light l1" />
              <circle cx="94" cy="51" r="2.4" fill="#fff3c4" class="fairy-light l2" />
              <circle cx="117" cy="49" r="2.1" fill="#ffe699" class="fairy-light l3" />
              <circle cx="163" cy="49" r="2.1" fill="#ffe699" class="fairy-light l4" />
              <circle cx="186" cy="51" r="2.4" fill="#fff3c4" class="fairy-light l5" />
              <circle cx="209" cy="49" r="2.1" fill="#ffe699" class="fairy-light l6" />

              <!-- Swaying Left & Right Hanging Brass Thookuvilakku Oil Lamps -->
              <g class="hanging-lamp-group lamp-left">
                <line x1="68" y1="40" x2="68" y2="57" stroke="#b57424" stroke-width="1" />
                <ellipse cx="68" cy="59" rx="5.5" ry="2.2" fill="url(#crestGoldGrad)" />
                <path d="M63 59 Q68 65 73 59" fill="rgba(212, 155, 80, 0.7)" />
                <ellipse cx="68" cy="55.5" rx="1.6" ry="3.2" fill="#ffb84d" class="lamp-flame" />
                <circle cx="68" cy="55.5" r="5" fill="rgba(255, 200, 90, 0.28)" class="lamp-glow" />
              </g>
              <g class="hanging-lamp-group lamp-right">
                <line x1="212" y1="40" x2="212" y2="57" stroke="#b57424" stroke-width="1" />
                <ellipse cx="212" cy="59" rx="5.5" ry="2.2" fill="url(#crestGoldGrad)" />
                <path d="M207 59 Q212 65 217 59" fill="rgba(212, 155, 80, 0.7)" />
                <ellipse cx="212" cy="55.5" rx="1.6" ry="3.2" fill="#ffb84d" class="lamp-flame" />
                <circle cx="212" cy="55.5" r="5" fill="rgba(255, 200, 90, 0.28)" class="lamp-glow" />
              </g>

              <!-- Carved Wooden Tharavadu Pillars & Open Welcome Courtyard Door -->
              <rect x="48" y="40" width="7" height="46" rx="1" fill="rgba(166, 101, 27, 0.16)" stroke="url(#crestGoldGrad)" stroke-width="0.9" />
              <rect x="225" y="40" width="7" height="46" rx="1" fill="rgba(166, 101, 27, 0.16)" stroke="url(#crestGoldGrad)" stroke-width="0.9" />
              <path d="M116 86 L116 58 C116 46 164 46 164 58 L164 86" fill="rgba(110, 35, 51, 0.12)" stroke="url(#crestGoldGrad)" stroke-width="1.2" />
              <!-- Standing Nilavilakku Lamp in Center Doorway -->
              <line x1="140" y1="84" x2="140" y2="66" stroke="#b57424" stroke-width="1.5" />
              <ellipse cx="140" cy="84" rx="5" ry="1.4" fill="#b57424" />
              <ellipse cx="140" cy="66" rx="4.5" ry="1.6" fill="#dfb25d" />
              <circle cx="140" cy="62" r="2.2" fill="#ffcf6b" class="lamp-flame" />

              <!-- Courtyard Steps -->
              <line x1="22" y1="86" x2="258" y2="86" stroke="url(#crestGoldGrad)" stroke-width="1.3" />
              <line x1="34" y1="90" x2="246" y2="90" stroke="url(#crestGoldGrad)" stroke-width="0.8" opacity="0.65" />
            </svg>
          </div>

          <div class="suite-badge emerald-badge">
            <svg viewBox="0 0 24 24" class="badge-icon" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span>Reception Venue &bull; Groom's Residence</span>
          </div>

          <h3 class="suite-title shiny-text">Kottivattath Meethal</h3>
          <p class="suite-venue-address">Kathiyode&ndash;Nadukil Road, Omassery &bull; Kozhikode District</p>
          <p class="suite-desc">Join us at the Groom's family home on Wednesday, 7 April 2027 to celebrate the wedding reception together.</p>

          <!-- Reception Highlights & Details -->
          <div class="venue-highlights-pill-box">
            <div class="venue-hl-row">
              <span class="hl-badge reception-badge-pill">APRIL 7, 2027</span>
              <span class="hl-desc">Wednesday &bull; Wedding Reception Celebration</span>
            </div>
            <div class="venue-hl-row">
              <span class="hl-badge reception-badge-pill">RESIDENCE</span>
              <span class="hl-desc">Kottivattath Meethal &bull; Kathiyode&ndash;Nadukil Road, Omassery</span>
            </div>
          </div>

          <!-- Stylized Mini Venue Map Preview Card -->
          <div class="venue-mini-map-preview reception-map-preview">
            <div class="map-bg-pattern" aria-hidden="true"></div>
            <div class="map-compass-badge">
              <span class="compass-symbol">🧭</span>
              <span class="compass-coords">Omassery, Kozhikode</span>
            </div>
            <div class="map-live-beacon reception-beacon">
              <span class="beacon-wave wave-1"></span>
              <span class="beacon-wave wave-2"></span>
              <span class="beacon-pin-head">📍</span>
            </div>
            <div class="map-caption">
              <strong>Kottivattath Meethal</strong> &bull; Groom's Residence, Omassery
            </div>
          </div>

          <div class="venue-action-row">
            <div class="star-border-btn-wrap">
              <div class="star-border-beam" aria-hidden="true"></div>
              <a
                [href]="receptionMapsUrl()"
                target="_blank"
                rel="noopener noreferrer"
                class="primary-venue-btn specular-btn"
                (mousemove)="onBtnMouseMove($event, recVenueBtnRef)"
                (mouseleave)="onBtnMouseLeave(recVenueBtnRef)"
                #recVenueBtnRef
              >
                <div class="btn-shine-sweep" aria-hidden="true"></div>
                <svg viewBox="0 0 24 24" class="nav-icon" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                </svg>
                <span>Navigate in Google Maps</span>
              </a>
            </div>

            <button type="button" class="copy-address-btn" (click)="copyReceptionAddress()">
              <span>{{ receptionAddressCopied() ? '✓ Address Copied!' : 'Copy Venue Address' }}</span>
            </button>
          </div>
        </div>

      </div>

      <!-- Section 4: Interactive Artisanal Photo Treasury with ReactBits TrueFocus -->
      <div class="photo-gallery-section reveal-item">
        <div class="section-title-wrap">
          <span class="section-eyebrow">A TREASURY OF SACRED MEMORIES</span>
          <h2 class="section-heading shiny-text">Our Story in Frames</h2>
          <p class="section-subtext">Every glance held a promise, every journey brought us here. Tap any frame to preview or personalize with photos.</p>
          <a routerLink="/photos" class="launch-lens-page-btn">
            <span>Enter 35mm Lens Photos Page</span>
            <span class="btn-arrow">&rarr;</span>
          </a>
        </div>

        <div class="gallery-grid" [class.has-hover]="hoveredPhotoId() !== null">
          @for (photo of photos(); track photo.id) {
            <div
              class="photo-card {{ photo.aspect }} spotlight-card"
              [class.focused]="hoveredPhotoId() === photo.id"
              [class.blurred]="hoveredPhotoId() !== null && hoveredPhotoId() !== photo.id"
              (mouseenter)="hoveredPhotoId.set(photo.id)"
              (mouseleave)="hoveredPhotoId.set(null)"
              (click)="openPhotoModal(photo)"
              (mousemove)="onCardTilt($event, cardEl)"
              (mouseleave)="onCardLeave(cardEl)"
              #cardEl
            >
              <!-- ReactBits Spotlight & Glare Layers -->
              <div class="card-spotlight-layer" aria-hidden="true"></div>
              <div class="card-glare-overlay" aria-hidden="true"></div>

              <!-- Baroque 24K Gold Corner Rosettes -->
              <div class="baroque-corner tl" aria-hidden="true">
                <svg viewBox="0 0 28 28" class="corner-svg"><path d="M2 2 L26 2 C16 4 6 14 2 26 Z" fill="none" stroke="url(#crestGoldGrad)" stroke-width="1.6"/><circle cx="8" cy="8" r="2.5" fill="#dfb25d"/></svg>
              </div>
              <div class="baroque-corner tr" aria-hidden="true">
                <svg viewBox="0 0 28 28" class="corner-svg"><path d="M26 2 L2 2 C12 4 22 14 26 26 Z" fill="none" stroke="url(#crestGoldGrad)" stroke-width="1.6"/><circle cx="20" cy="8" r="2.5" fill="#dfb25d"/></svg>
              </div>
              <div class="baroque-corner bl" aria-hidden="true">
                <svg viewBox="0 0 28 28" class="corner-svg"><path d="M2 26 L26 26 C16 24 6 14 2 2 Z" fill="none" stroke="url(#crestGoldGrad)" stroke-width="1.6"/><circle cx="8" cy="20" r="2.5" fill="#dfb25d"/></svg>
              </div>
              <div class="baroque-corner br" aria-hidden="true">
                <svg viewBox="0 0 28 28" class="corner-svg"><path d="M26 26 L2 26 C12 24 22 14 26 2 Z" fill="none" stroke="url(#crestGoldGrad)" stroke-width="1.6"/><circle cx="20" cy="20" r="2.5" fill="#dfb25d"/></svg>
              </div>

              <div class="photo-frame-content" [class.has-photo]="photo.customImgUrl || photo.src">
                @if (photo.customImgUrl || photo.src) {
                  <img
                    [src]="photo.customImgUrl || photo.src"
                    [alt]="photo.title"
                    [style.objectPosition]="photo.objectPosition || 'center center'"
                    class="custom-photo-img"
                    loading="lazy"
                  />
                } @else {
                  <!-- Handcrafted Royal Art Silhouette Placeholders -->
                  <div class="luxury-placeholder-art artwork-frame-{{ photo.id }}">
                    <div class="art-silhouette-canvas">
                      @switch (photo.id) {
                        @case (1) {
                          <!-- Frame 1: Mandapam & Sacred Vows -->
                          <svg viewBox="0 0 160 160" class="art-svg">
                            <circle cx="80" cy="80" r="70" fill="none" stroke="url(#crestGoldGrad)" stroke-width="1" stroke-dasharray="3 2" opacity="0.5"/>
                            <path d="M30 40 Q80 15 130 40 L130 46 Q80 25 30 46 Z" fill="url(#crestGoldGrad)" opacity="0.6"/>
                            <!-- Couple Silhouette -->
                            <ellipse cx="68" cy="72" rx="12" ry="14" fill="#6e2333" opacity="0.8"/>
                            <path d="M52 135 C52 95 84 95 84 135 Z" fill="#6e2333" opacity="0.8"/>
                            <ellipse cx="94" cy="74" rx="10" ry="12" fill="#8c3346" opacity="0.8"/>
                            <path d="M82 135 C82 100 108 100 108 135 Z" fill="#8c3346" opacity="0.8"/>
                            <circle cx="80" cy="62" r="3" fill="#dfb25d"/>
                          </svg>
                        }
                        @case (2) {
                          <!-- Frame 2: Whispers Under Starlight & Palms -->
                          <svg viewBox="0 0 160 160" class="art-svg">
                            <path d="M125 35 A22 22 0 1 0 145 60 A18 18 0 1 1 125 35 Z" fill="url(#crestGoldGrad)" opacity="0.75"/>
                            <path d="M25 140 Q40 80 70 50 Q60 55 45 62 M70 50 Q85 60 90 70 M70 50 Q65 40 50 35 M70 50 Q75 35 90 35" stroke="url(#crestGoldGrad)" stroke-width="1.8" fill="none" opacity="0.6"/>
                            <ellipse cx="95" cy="100" rx="10" ry="12" fill="#6e2333" opacity="0.8"/>
                            <ellipse cx="115" cy="102" rx="9" ry="11" fill="#8c3346" opacity="0.8"/>
                            <path d="M82 145 C82 118 128 118 128 145 Z" fill="#6e2333" opacity="0.75"/>
                          </svg>
                        }
                        @case (3) {
                          <!-- Frame 3: Traditional Kerala Nilavilakku (Sacred Lamp) -->
                          <svg viewBox="0 0 160 160" class="art-svg">
                            <ellipse cx="80" cy="142" rx="35" ry="8" fill="url(#crestGoldGrad)" opacity="0.6"/>
                            <path d="M76 140 L76 75 L84 75 L84 140 Z" fill="url(#crestGoldGrad)" opacity="0.7"/>
                            <ellipse cx="80" cy="75" rx="30" ry="8" fill="url(#crestGoldGrad)" opacity="0.8"/>
                            <path d="M78 72 Q80 50 80 48 Q82 50 82 72 Z" fill="#dfb25d"/>
                            <circle cx="80" cy="46" r="6" fill="#fae09a"/>
                            <!-- Jasmine Garland -->
                            <path d="M50 78 Q80 98 110 78" fill="none" stroke="#fff8db" stroke-width="3" stroke-dasharray="2 3"/>
                          </svg>
                        }
                        @case (4) {
                          <!-- Frame 4: Sunset Backwaters & Lotus -->
                          <svg viewBox="0 0 160 160" class="art-svg">
                            <circle cx="80" cy="65" r="28" fill="url(#crestGoldGrad)" opacity="0.4"/>
                            <line x1="20" y1="105" x2="140" y2="105" stroke="url(#crestGoldGrad)" stroke-width="1.5" opacity="0.6"/>
                            <line x1="35" y1="118" x2="125" y2="118" stroke="url(#crestGoldGrad)" stroke-width="1" opacity="0.4"/>
                            <line x1="50" y1="130" x2="110" y2="130" stroke="url(#crestGoldGrad)" stroke-width="0.8" opacity="0.3"/>
                            <!-- Couple in Kettuvallam -->
                            <path d="M45 105 Q80 120 115 105 Z" fill="#6e2333" opacity="0.7"/>
                            <circle cx="75" cy="95" r="5" fill="#8c3346"/>
                            <circle cx="85" cy="96" r="4.5" fill="#6e2333"/>
                          </svg>
                        }
                        @case (5) {
                          <!-- Frame 5: Sacred Rings & Garland -->
                          <svg viewBox="0 0 160 160" class="art-svg">
                            <circle cx="68" cy="80" r="22" fill="none" stroke="url(#crestGoldGrad)" stroke-width="3"/>
                            <circle cx="92" cy="80" r="22" fill="none" stroke="url(#crestGoldGrad)" stroke-width="3"/>
                            <!-- Diamond Glint -->
                            <polygon points="68,54 71,58 75,58 72,61 73,65 68,62 63,65 64,61 61,58 65,58" fill="#fff8db"/>
                          </svg>
                        }
                        @default {
                          <!-- Frame 6: Grand Procession & Muthukkuda -->
                          <svg viewBox="0 0 160 160" class="art-svg">
                            <path d="M40 70 Q80 25 120 70 Z" fill="url(#crestGoldGrad)" opacity="0.65"/>
                            <line x1="80" y1="70" x2="80" y2="135" stroke="url(#crestGoldGrad)" stroke-width="2.5"/>
                            <!-- Decorative umbrella tassels -->
                            <circle cx="45" cy="74" r="3" fill="#dfb25d"/>
                            <circle cx="62" cy="74" r="3" fill="#dfb25d"/>
                            <circle cx="80" cy="74" r="3" fill="#dfb25d"/>
                            <circle cx="98" cy="74" r="3" fill="#dfb25d"/>
                            <circle cx="115" cy="74" r="3" fill="#dfb25d"/>
                            <ellipse cx="80" cy="25" rx="5" ry="3" fill="#dfb25d"/>
                          </svg>
                        }
                      }
                    </div>
                    <span class="placeholder-badge">{{ photo.placeholderTag }}</span>
                  </div>
                }

                <div class="frame-shimmer" aria-hidden="true"></div>

                <div class="photo-caption-bar">
                  <h4 class="photo-card-title">{{ photo.title }}</h4>
                  <p class="photo-card-sub">{{ photo.subtitle }}</p>
                  <span class="tap-hint">Tap to inspect or personalize &rsaquo;</span>
                </div>
              </div>
            </div>
          }
        </div>
      </div>

      <!-- Section 5: The Sacred Muhurtham & Event Details -->
      <div id="ceremony-functions" class="ceremony-details-section reveal-item">
        <div
          class="ceremony-card spotlight-card"
          (mousemove)="onCardTilt($event, ceremonyRef)"
          (mouseleave)="onCardLeave(ceremonyRef)"
          #ceremonyRef
        >
          <!-- ReactBits Spotlight & Glare Layers -->
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div class="card-glare-overlay" aria-hidden="true"></div>
          <div class="card-shimmer-highlight" aria-hidden="true"></div>

          <div class="auspicious-banner">
            <span class="malayalam-script shiny-text">ശുഭ മുഹൂർത്തം</span>
            <span class="banner-sub">Auspicious Wedding Muhurtham</span>
          </div>

          <p class="ceremony-lead">With the blessings of God and the joy of our parents, we invite you to witness our sacred union.</p>

          <div class="ceremony-highlights-grid">
            <div class="highlight-item">
              <div class="hl-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <circle cx="12" cy="12" r="10"></circle>
                  <polyline points="12 6 12 12 16 14"></polyline>
                </svg>
              </div>
              <h4 class="hl-title">The Muhurtham</h4>
              <p class="hl-value">10:15 AM &ndash; 11:00 AM</p>
              <p class="hl-note">Sunday, 4 April 2027 (Meenam 21)</p>
            </div>

            <div class="highlight-item">
              <div class="hl-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </div>
              <h4 class="hl-title">The Auditorium</h4>
              <p class="hl-value">St. Paul's Auditorium</p>
              <p class="hl-note">Puthoor, Kottarakkara</p>
            </div>

            <div class="highlight-item">
              <div class="hl-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
                  <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
                  <line x1="6" y1="1" x2="6" y2="4"></line>
                  <line x1="10" y1="1" x2="10" y2="4"></line>
                  <line x1="14" y1="1" x2="14" y2="4"></line>
                </svg>
              </div>
              <h4 class="hl-title">Grand Wedding Feast</h4>
              <p class="hl-value">Kerala Wedding Sadhya</p>
              <p class="hl-note">12:30 PM Onwards</p>
            </div>
          </div>
        </div>

        <!-- Animated Journey Bridge: Kollam (Apr 4) -> Kozhikode (Apr 7) -->
        <div
          #journeyBridgeRef
          class="functions-journey-bridge"
          [class.is-revealed]="receptionVisible()"
          aria-hidden="true"
        >
          <div class="bridge-stop stop-start">
            <span class="stop-dot"></span>
            <span class="stop-text">Apr 4 &bull; Kottarakkara</span>
          </div>
          <div class="bridge-rail">
            <div class="bridge-line"></div>
            <div class="bridge-traveler">✦</div>
          </div>
          <div class="bridge-stop stop-end">
            <span class="stop-text">Apr 7 &bull; Omassery, Kozhikode</span>
            <span class="stop-dot end-dot"></span>
          </div>
        </div>

        <!-- Chapter II: Animated Grand Wedding Reception Showcase (Groom's Residence) -->
        <div
          #receptionCardRef
          id="reception-function"
          class="ceremony-card reception-showcase-card spotlight-card"
          [class.is-revealed]="receptionVisible()"
          (mousemove)="onCardTilt($event, receptionCardEl)"
          (mouseleave)="onCardLeave(receptionCardEl)"
          #receptionCardEl
        >
          <!-- Animated Orbiting Gold Trim & Specular Spotlight Layers -->
          <div class="reception-orbit-glow" aria-hidden="true"></div>
          <div class="card-spotlight-layer" aria-hidden="true"></div>
          <div class="card-glare-overlay" aria-hidden="true"></div>

          <!-- Drifting Golden Celebration Sparks (GPU composited) -->
          <div class="reception-sparks-layer" aria-hidden="true">
            <span class="rec-spark s1">✦</span>
            <span class="rec-spark s2">✦</span>
            <span class="rec-spark s3">•</span>
            <span class="rec-spark s4">✦</span>
            <span class="rec-spark s5">•</span>
            <span class="rec-spark s6">✦</span>
          </div>

          <!-- Swaying Brass Lantern Corners -->
          <svg class="corner-lantern left-lantern" viewBox="0 0 60 90" aria-hidden="true">
            <line x1="30" y1="0" x2="30" y2="34" stroke="rgba(250, 224, 154, 0.72)" stroke-width="1.3" />
            <circle cx="30" cy="36" r="3.2" fill="#dfb25d" />
            <path d="M22 44 L38 44 L35 66 L25 66 Z" fill="rgba(250, 224, 154, 0.16)" stroke="#dfb25d" stroke-width="1.2" />
            <path d="M20 44 Q30 35 40 44 Z" fill="#dfb25d" />
            <ellipse cx="30" cy="56" rx="2.6" ry="5" fill="#ffd97d" class="lantern-flame-pulse" />
            <circle cx="30" cy="55" r="11" fill="rgba(255, 214, 120, 0.22)" class="lantern-aura-pulse" />
            <path d="M25 66 L35 66 L30 74 Z" fill="#b57424" />
          </svg>
          <svg class="corner-lantern right-lantern" viewBox="0 0 60 90" aria-hidden="true">
            <line x1="30" y1="0" x2="30" y2="34" stroke="rgba(250, 224, 154, 0.72)" stroke-width="1.3" />
            <circle cx="30" cy="36" r="3.2" fill="#dfb25d" />
            <path d="M22 44 L38 44 L35 66 L25 66 Z" fill="rgba(250, 224, 154, 0.16)" stroke="#dfb25d" stroke-width="1.2" />
            <path d="M20 44 Q30 35 40 44 Z" fill="#dfb25d" />
            <ellipse cx="30" cy="56" rx="2.6" ry="5" fill="#ffd97d" class="lantern-flame-pulse" />
            <circle cx="30" cy="55" r="11" fill="rgba(255, 214, 120, 0.22)" class="lantern-aura-pulse" />
            <path d="M25 66 L35 66 L30 74 Z" fill="#b57424" />
          </svg>

          <div class="reception-chapter-pill">
            <span class="pill-spark">✦</span>
            <span>Groom's Family Celebration</span>
            <span class="pill-spark">✦</span>
          </div>

          <div class="auspicious-banner reception-banner">
            <span class="malayalam-script reception-malayalam">വിവാഹ സൽക്കാരം</span>
            <span class="banner-sub reception-banner-sub">Grand Wedding Reception</span>
          </div>

          <p class="ceremony-lead reception-lead">
            With hearts full of gratitude and joy, the Groom's family warmly invites you to celebrate with us at home.
          </p>

          <div class="ceremony-highlights-grid reception-highlights-grid">
            <div class="highlight-item reception-hl-item delay-1">
              <div class="hl-icon reception-hl-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                  <line x1="16" y1="2" x2="16" y2="6"></line>
                  <line x1="8" y1="2" x2="8" y2="6"></line>
                  <line x1="3" y1="10" x2="21" y2="10"></line>
                </svg>
              </div>
              <h4 class="hl-title">The Reception Date</h4>
              <p class="hl-value">Wednesday, 7 April 2027</p>
              <p class="hl-note">Celebrating Newlywed Joy</p>
            </div>

            <div class="highlight-item reception-hl-item delay-2">
              <div class="hl-icon reception-hl-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </div>
              <h4 class="hl-title">Groom's Residence</h4>
              <p class="hl-value">Kottivattath Meethal</p>
              <p class="hl-note">Groom's Family Home</p>
            </div>

            <div class="highlight-item reception-hl-item delay-3">
              <div class="hl-icon reception-hl-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
              <h4 class="hl-title">Venue Location</h4>
              <p class="hl-value">Omassery, Kozhikode</p>
              <p class="hl-note">Kathiyode&ndash;Nadukil Road &bull; Kozhikode District</p>
            </div>
          </div>

          <div class="reception-actions-footer">
            <div class="star-border-btn-wrap">
              <div class="star-border-beam" aria-hidden="true"></div>
              <a
                [href]="receptionMapsUrl()"
                target="_blank"
                rel="noopener noreferrer"
                class="reception-map-cta specular-btn"
                (mousemove)="onBtnMouseMove($event, recCtaBtn)"
                (mouseleave)="onBtnMouseLeave(recCtaBtn)"
                #recCtaBtn
              >
                <div class="btn-shine-sweep" aria-hidden="true"></div>
                <svg viewBox="0 0 24 24" class="nav-icon" fill="none" stroke="currentColor" stroke-width="2">
                  <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                </svg>
                <span>Open Reception Location</span>
              </a>
            </div>

            <button
              type="button"
              class="reception-cal-cta specular-btn"
              (click)="addReceptionToCalendar()"
              (mousemove)="onBtnMouseMove($event, recCalBtn)"
              (mouseleave)="onBtnMouseLeave(recCalBtn)"
              #recCalBtn
            >
              <div class="btn-shine-sweep" aria-hidden="true"></div>
              <svg viewBox="0 0 24 24" class="nav-icon" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
              <span>Save Reception to Calendar</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Section 8.5: Scroll-Driven "OUR" -> Functions / Photos Choreography (Before Final Crest Logo) -->
      <section
        #promiseRunway
        class="our-promise-runway"
        aria-label="Our Functions and Photos"
      >
        <div class="promise-sticky-stage">
          <div class="promise-composition-frame">
            <!-- Hero Scroll Word: "OUR" rises to exact center, then glides to the right -->
            <div #promiseWordsRow class="promise-words-row">
              <span #promiseOurWord class="promise-split-word word-our">OUR</span>
            </div>

            <!-- Revealed Hairline-Framed Links: Functions & Photos -->
            <div #promiseCenterCol class="promise-center-column">
              <button
                #promiseRow1
                type="button"
                class="promise-pillar-row has-top-rule"
                (click)="scrollToFunctions()"
              >
                <span class="pillar-label">FUNCTIONS</span>
              </button>

              <a
                #promiseRow2
                routerLink="/photos"
                class="promise-pillar-row"
              >
                <span class="pillar-label">PHOTOS</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 9: Royal Grand Sign-off & Footer -->
      <footer class="grand-footer reveal-item">
        <div class="footer-crest-symbol" aria-hidden="true">
          <img
            src="assets/images/logo-crest.webp"
            alt=""
            width="68"
            height="68"
            class="mini-crest-img"
            loading="lazy"
          />
        </div>

        <p class="footer-blessing-text">We cannot wait to celebrate this milestone with you</p>
        <p class="footer-signoff-names">With love, Ajith &amp; Ammu</p>
        <p class="footer-coordinates">Kottarakkara, Kollam &bull; Omassery, Kozhikode &bull; Kerala</p>
        <p class="footer-credit">Handcrafted with celebration &bull; April 2027</p>
      </footer>

      <!-- Lightbox Modal for Photo Placeholders & Image Upload -->
      @if (selectedPhoto()) {
        <div class="modal-backdrop" (click)="closePhotoModal()" role="dialog" aria-modal="true">
          <div class="modal-dialog photo-modal-dialog" (click)="$event.stopPropagation()">
            <button type="button" class="modal-close-btn" (click)="closePhotoModal()" aria-label="Close modal">&times;</button>
            
            <h3 class="modal-title">{{ selectedPhoto()?.title }}</h3>
            <p class="modal-sub">{{ selectedPhoto()?.subtitle }}</p>

            <div class="modal-preview-frame">
              @if (selectedPhoto()?.customImgUrl || selectedPhoto()?.src) {
                <img
                  [src]="selectedPhoto()?.customImgUrl || selectedPhoto()?.src"
                  [alt]="selectedPhoto()?.title || 'Preview'"
                  class="modal-img-preview"
                />
              } @else {
                <div class="modal-placeholder-box">
                  <svg viewBox="0 0 64 64" class="modal-cam-svg">
                    <circle cx="32" cy="32" r="28" stroke="url(#crestGoldGrad)" stroke-width="1.2" stroke-dasharray="4 2" fill="none" opacity="0.4"/>
                    <path d="M22 26 L26 20 L38 20 L42 26 L50 26 C52.2 26 54 27.8 54 30 L54 48 C54 50.2 52.2 52 50 52 L14 52 C11.8 52 10 50.2 10 48 L10 30 C10 27.8 11.8 26 14 26 Z" stroke="url(#crestGoldGrad)" stroke-width="1.8" fill="rgba(223, 178, 93, 0.1)"/>
                    <circle cx="32" cy="39" r="8" stroke="url(#crestGoldGrad)" stroke-width="1.8" fill="none"/>
                  </svg>
                  <p class="modal-box-tip">{{ selectedPhoto()?.placeholderTag }}</p>
                  <span class="modal-sub-tip">Click below to upload and preview a real photo in this slot!</span>
                </div>
              }
            </div>

            <div class="modal-upload-controls">
              <label class="custom-file-upload-btn">
                <input type="file" accept="image/*" (change)="onFileSelected($event)" hidden />
                <span>📷 Upload Real Photo Here</span>
              </label>

              @if (selectedPhoto()?.customImgUrl) {
                <button type="button" class="reset-photo-btn" (click)="resetCustomPhoto()">
                  <span>{{ selectedPhoto()?.src ? 'Reset to Original' : 'Reset to Placeholder' }}</span>
                </button>
              }
            </div>
          </div>
        </div>
      }

      <!-- Shared SVG Gradient Definitions -->
      <svg width="0" height="0" class="svg-defs">
        <defs>
          <linearGradient id="crestGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fff5db" />
            <stop offset="35%" stop-color="#fae09a" />
            <stop offset="70%" stop-color="#dfa84a" />
            <stop offset="100%" stop-color="#8a5214" />
          </linearGradient>
        </defs>
      </svg>

    </section>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      position: relative;
      z-index: 10;
    }

    .luxury-details-container {
      width: 100%;
      max-width: 1080px;
      margin: 0 auto;
      padding: 40px 24px 100px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 56px;
      box-sizing: border-box;
      position: relative;
    }

    /* Ambient Audio Controller Bar */
    .audio-control-bar {
      display: flex;
      justify-content: center;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      width: 100%;
      margin-bottom: -15px;
    }

    .photos-nav-pill {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      padding: 10px 20px;
      border-radius: 40px;
      background: #2b0e16;
      border: 1.5px solid rgba(223, 178, 93, 0.52);
      color: #fbf3e6;
      font-family: var(--font-sans);
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-decoration: none;
      box-shadow: 0 8px 24px rgba(43, 14, 22, 0.2);
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.25s ease, border-color 0.25s ease;

      .aperture-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #dfb25d;
        box-shadow: 0 0 8px rgba(223, 178, 93, 0.75);
      }

      &:hover {
        transform: translateY(-2px);
        background: #3d141e;
        border-color: #dfb25d;
      }
    }

    .audio-toggle-btn {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      padding: 10px 22px;
      border-radius: 40px;
      background: rgba(255, 255, 255, 0.95);
      border: 1.5px solid rgba(212, 155, 80, 0.45);
      color: #3b141d;
      font-family: var(--font-sans);
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(184, 107, 88, 0.14), inset 0 1px 0 #ffffff;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);

      &:hover {
        transform: translateY(-2px);
        border-color: rgba(212, 155, 80, 0.85);
        box-shadow: 0 12px 30px rgba(184, 107, 88, 0.22);
      }

      &.playing {
        border-color: #25a26b;
        color: #0d4a2f;
        background: rgba(255, 255, 255, 0.95);
        box-shadow: 0 8px 24px rgba(37, 162, 107, 0.25);

        .sound-wave .bar {
          animation: wavePulse 0.65s ease-in-out infinite alternate;
        }
        .sound-wave .bar-2 { animation-delay: 0.16s; }
        .sound-wave .bar-3 { animation-delay: 0.32s; }
        .sound-wave .bar-4 { animation-delay: 0.48s; }
      }
    }

    .sound-wave {
      display: flex;
      align-items: flex-end;
      gap: 3px;
      height: 14px;

      .bar {
        width: 3px;
        background: currentColor;
        border-radius: 2px;
        height: 14px;
        transform-origin: bottom center;
        will-change: transform;
      }
      .bar-1 { transform: scaleY(0.42); }
      .bar-2 { transform: scaleY(0.85); }
      .bar-3 { transform: scaleY(0.64); }
      .bar-4 { transform: scaleY(1); }
    }

    @keyframes wavePulse {
      0% { transform: scaleY(0.25); }
      100% { transform: scaleY(1); }
    }

    /* Section 1: Royal Monogram & Greeting */
    .royal-header {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      width: 100%;
      max-width: 760px;
      gap: 14px;
    }

    .monogram-crest {
      width: 136px;
      height: 136px;
      margin-bottom: 4px;
      cursor: pointer;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);

      @media (max-width: 640px) {
        width: 112px;
        height: 112px;
      }

      .crest-logo-img {
        width: 100%;
        height: 100%;
        display: block;
        object-fit: contain;
      }
    }

    .family-invitation {
      font-family: var(--font-sans);
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.22em;
      color: #7d2e3e;
      font-weight: 700;
    }

    .couple-title {
      font-family: var(--font-royal);
      font-size: clamp(38px, 8vw, 68px);
      font-weight: 700;
      background: linear-gradient(110deg, #2b0e16 0%, #6e2433 25%, #b57424 50%, #6e2433 75%, #2b0e16 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      letter-spacing: 0.04em;
      line-height: 1.1;
    }

    .wedding-tagline {
      font-family: var(--font-caveat);
      font-size: clamp(20px, 4.5vw, 27px);
      color: #54212d;
      max-width: 600px;
      line-height: 1.4;
    }

    .ornate-gold-divider {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 220px;
      gap: 12px;
      margin-top: 8px;

      .divider-line {
        flex: 1;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(181, 116, 36, 0.5), transparent);
      }

      .divider-diamond {
        width: 14px;
        height: 14px;
        background: #b57424;
        transform: rotate(45deg);
        box-shadow: 0 0 10px rgba(181, 116, 36, 0.4);
      }
    }

    /* ========================================================
       ReactBits Creative Components Suite:
       - Spotlight Card (Cursor Tracking Mesh Glow)
       - Glare Overlay (Specular Reflection)
       - Border Beam (Luminous Orbiting Edge Light)
       - Star Border Button (Orbiting Conic Glow)
       - Shiny Text (Metallic 24k Gold Sweep)
       - True Focus (Depth of Field Defocus on Sibling Cards)
       - Specular Magnetic Buttons
       ======================================================== */
    .spotlight-card {
      position: relative;
      overflow: hidden;
      --mouse-x: 50%;
      --mouse-y: 50%;
    }

    .card-spotlight-layer {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 1;
      opacity: 0;
      transition: opacity 0.35s ease;
      background: radial-gradient(
        420px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
        rgba(254, 215, 170, 0.45),
        transparent 75%
      );
    }

    .card-glare-overlay {
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      z-index: 1;
      opacity: 0;
      transition: opacity 0.35s ease;
      background: radial-gradient(
        320px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
        rgba(255, 255, 255, 0.55),
        transparent 65%
      );
    }

    .spotlight-card:hover .card-spotlight-layer,
    .spotlight-card:hover .card-glare-overlay {
      opacity: 1;
    }

    /* ReactBits Radiant Gold Border Trim */
    .border-beam-ring {
      position: absolute;
      inset: -1px;
      border-radius: inherit;
      pointer-events: none;
      z-index: 2;
      border: 1.5px solid rgba(212, 155, 80, 0.5);
      box-shadow: inset 0 0 12px rgba(223, 178, 93, 0.12);
    }

    /* ReactBits Shiny Text Animation */
    .shiny-text {
      background: linear-gradient(
        110deg,
        #2b0e16 0%,
        #6e2433 25%,
        #b57424 50%,
        #6e2433 75%,
        #2b0e16 100%
      );
      background-size: 250% auto;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-position: 50% center;

      &.couple-title:hover,
      &:not(.couple-title):hover {
        animation: shinyTextSweep 3s ease-in-out infinite;
      }
    }

    @keyframes shinyTextSweep {
      0% {
        background-position: 250% center;
      }
      100% {
        background-position: -250% center;
      }
    }

    /* ReactBits Specular Magnetic Button */
    .specular-btn {
      position: relative;
      overflow: hidden;
      transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;
      will-change: transform;

      .btn-shine-sweep {
        position: absolute;
        top: 0;
        left: -120%;
        width: 70%;
        height: 100%;
        background: linear-gradient(
          90deg,
          transparent,
          rgba(255, 255, 255, 0.45),
          transparent
        );
        transform: skewX(-22deg);
        pointer-events: none;
        transition: left 0.65s cubic-bezier(0.16, 1, 0.3, 1);
      }

      &:hover .btn-shine-sweep {
        left: 180%;
      }
    }

    /* ReactBits Star Border Glowing Orbit */
    .star-border-btn {
      position: relative;
      overflow: hidden;
      z-index: 1;

      &::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 250%;
        height: 250%;
        background: conic-gradient(
          from 0deg,
          transparent 0%,
          rgba(255, 255, 255, 0.95) 12%,
          rgba(212, 155, 80, 0.95) 20%,
          transparent 28%,
          transparent 100%
        );
        animation: starBorderOrbit 4s linear infinite;
        z-index: -2;
        pointer-events: none;
      }

      &::after {
        content: '';
        position: absolute;
        inset: 1.5px;
        background: inherit;
        border-radius: inherit;
        z-index: -1;
        pointer-events: none;
      }
    }

    @keyframes starBorderOrbit {
      0% { transform: translate(-50%, -50%) rotate(0deg); }
      100% { transform: translate(-50%, -50%) rotate(360deg); }
    }

    /* ReactBits Elegant Text Reveal */
    .blur-text-reveal {
      animation: blurTextReveal 1s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    @keyframes blurTextReveal {
      0% {
        opacity: 0;
        transform: translateY(14px) scale(0.97);
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    /* ReactBits True Focus Depth Effect */
    .ceremony-highlights-grid,
    .story-cards-grid,
    .gallery-grid,
    .timeline-container {
      transition: filter 0.3s ease;
    }

    .ceremony-highlights-grid:hover .highlight-item:not(:hover),
    .story-cards-grid:hover .story-card:not(:hover),
    .gallery-grid:hover .photo-card:not(:hover),
    .timeline-container:hover .timeline-item:not(:hover) .timeline-content {
      filter: blur(1.5px) opacity(0.52);
      transform: scale(0.98);
      transition: filter 0.3s ease, opacity 0.3s ease, transform 0.3s ease;
    }

    .highlight-item,
    .story-card,
    .photo-card,
    .timeline-content {
      transition: filter 0.3s ease, opacity 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
    }

    /* Section 2: Redesigned Royal Astrological Chronometer */
    .chronometer-card {
      position: relative;
      width: 100%;
      max-width: 760px;
      padding: 48px 36px 40px;
      border-radius: 44px 44px 28px 28px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 246, 240, 0.92) 100%);
      border: 1.5px solid rgba(212, 155, 80, 0.45);
      box-shadow: 0 24px 60px rgba(184, 107, 88, 0.16), 0 0 35px rgba(223, 178, 93, 0.18), inset 0 1.5px 0 #ffffff;
      text-align: center;
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease-out;

      &:hover {
        box-shadow: 0 32px 80px rgba(184, 107, 88, 0.24), 0 0 50px rgba(223, 178, 93, 0.28);
      }
    }

    .chronometer-switcher {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px;
      border-radius: 999px;
      background: rgba(110, 35, 51, 0.08);
      border: 1px solid rgba(212, 155, 80, 0.38);
      margin-bottom: 18px;
      position: relative;
      z-index: 3;

      .chronometer-tab {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 18px;
        border-radius: 999px;
        border: none;
        background: transparent;
        color: #6e2333;
        font-family: var(--font-sans);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        cursor: pointer;
        transition: all 0.32s cubic-bezier(0.16, 1, 0.3, 1);

        .tab-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgba(181, 116, 36, 0.45);
          transition: transform 0.3s ease, background-color 0.3s ease, box-shadow 0.3s ease;
        }

        &:hover:not(.active) {
          background: rgba(255, 255, 255, 0.55);
          color: #3b141d;
        }

        &.active {
          background: linear-gradient(135deg, #2b0e16 0%, #581827 100%);
          color: #fae09a;
          box-shadow: 0 6px 18px rgba(43, 14, 22, 0.25);

          .tab-dot {
            background: #fae09a;
            transform: scale(1.25);
            box-shadow: 0 0 8px rgba(250, 224, 154, 0.85);
          }
        }
      }
    }

    .dials-grid {
      transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.24s ease;

      &.dial-switching {
        opacity: 0.45;
        transform: scale(0.97) translateY(3px);
      }
    }

    .chronometer-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 20px;
      border-radius: 30px;
      background: rgba(240, 180, 160, 0.25);
      border: 1px solid rgba(190, 110, 75, 0.35);
      color: #6e2333;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.18em;
      font-weight: 700;
      margin-bottom: 14px;

      .badge-dot {
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: #b57424;
        box-shadow: 0 0 8px #b57424;
      }
    }

    .chronometer-heading {
      font-family: var(--font-royal);
      font-size: clamp(24px, 5vw, 34px);
      font-weight: 700;
      color: #2b0e16;
      letter-spacing: 0.06em;
      margin-bottom: 8px;
    }

    .chronometer-date-str {
      font-family: var(--font-sans);
      font-size: 13px;
      letter-spacing: 0.12em;
      color: #7d3343;
      font-weight: 600;
      text-transform: uppercase;
      margin-bottom: 34px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;

      .date-ornament {
        color: #b57424;
        font-size: 11px;
      }
    }

    .dials-grid {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: clamp(8px, 2.5vw, 18px);
      margin-bottom: 34px;
    }

    .cathedral-arch-dial {
      flex: 1;
      max-width: 125px;
      min-width: 74px;
      padding: 16px 8px 14px;
      border-radius: 44px 44px 18px 18px;
      background: linear-gradient(180deg, #ffffff 0%, #fff7f2 100%);
      border: 1.5px solid rgba(212, 155, 80, 0.48);
      box-shadow: 0 12px 28px rgba(184, 107, 88, 0.14), inset 0 1.5px 0 #ffffff;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease;

      &.seconds-box {
        border-color: rgba(212, 155, 80, 0.7);
        background: linear-gradient(180deg, #ffffff 0%, #ffefe6 100%);
      }
    }

    .arch-apex-crest {
      font-size: 13px;
      color: #b57424;
      line-height: 1;
      margin-bottom: 2px;
      text-shadow: 0 0 6px rgba(212, 155, 80, 0.5);

      &.pulse-crest {
        animation: dialHaloPulse 1.8s ease-in-out infinite;
      }
    }

    .dial-inner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      width: 100%;
    }

    .dial-num {
      font-family: var(--font-royal);
      font-size: clamp(34px, 7.5vw, 56px);
      font-weight: 800;
      line-height: 1;
      background: linear-gradient(180deg, #2b0e16 0%, #6e2433 35%, #a6651b 75%, #704108 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      filter: drop-shadow(0 2px 6px rgba(184, 107, 88, 0.2));
    }

    .dial-unit-tag {
      font-family: var(--font-sans);
      font-size: clamp(9.5px, 2vw, 11px);
      letter-spacing: 0.18em;
      color: #7d3141;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 10px;
      background: rgba(212, 155, 80, 0.12);
      border: 1px solid rgba(212, 155, 80, 0.3);

      &.seconds-tag {
        background: rgba(212, 155, 80, 0.2);
        border-color: rgba(212, 155, 80, 0.5);
      }
    }

    .arch-gold-trim {
      position: absolute;
      inset: 3px;
      border-radius: 40px 40px 14px 14px;
      border: 1px solid rgba(212, 155, 80, 0.2);
      pointer-events: none;
    }

    .dial-separator {
      font-size: clamp(14px, 3.5vw, 20px);
      color: rgba(181, 116, 36, 0.65);
      margin-top: -6px;
    }

    .seconds-halo-rings {
      position: absolute;
      inset: -2px;
      border-radius: inherit;
      border: 1.5px solid rgba(212, 155, 80, 0.6);
      animation: dialHaloPulse 1.8s ease-in-out infinite;
      pointer-events: none;
    }

    @keyframes dialHaloPulse {
      0%, 100% { opacity: 0.25; transform: scale(1); }
      50% { opacity: 0.85; transform: scale(1.03); }
    }

    .calendar-action-bar {
      display: flex;
      justify-content: center;
      width: 100%;
    }

    /* ReactBits StarBorder Animation */
    .star-border-btn-wrap {
      position: relative;
      display: inline-flex;
      border-radius: 34px;
      padding: 1.5px;
      overflow: hidden;

      .star-border-beam {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        border: 1.5px solid rgba(223, 178, 93, 0.65);
        pointer-events: none;
      }
    }

    .calendar-btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 14px 28px;
      border-radius: 32px;
      background: linear-gradient(135deg, #ffffff 0%, #fff2eb 100%);
      border: 1px solid rgba(212, 155, 80, 0.5);
      color: #3b141d;
      font-family: var(--font-sans);
      font-size: 13.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(184, 107, 88, 0.14);
      transition: all 0.25s ease;
      position: relative;
      z-index: 1;

      &:hover {
        background: linear-gradient(135deg, #ffffff 0%, #fae2d6 100%);
        border-color: rgba(212, 155, 80, 0.8);
        transform: translateY(-2px);
        box-shadow: 0 12px 30px rgba(184, 107, 88, 0.22);
      }

      .cal-icon {
        width: 17px;
        height: 17px;
        stroke: #a6651b;
      }
    }

    /* ========================================================
       ReactBits Kinetic ScrollVelocity Royal Silk Ribbon Banner
       - Infinite Counter-Scrolling Silk Ribbons
       - Reacts to Scroll Velocity: accelerates and skews dynamically
       ======================================================== */
    .royal-velocity-ribbon-stage {
      position: relative;
      width: 100vw;
      margin-left: calc(-50vw + 50%);
      margin-right: calc(-50vw + 50%);
      overflow: hidden;
      padding: 16px 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: linear-gradient(90deg, rgba(254, 224, 210, 0.45) 0%, rgba(255, 245, 238, 0.88) 50%, rgba(254, 224, 210, 0.45) 100%);
      border-top: 1px solid rgba(212, 155, 80, 0.35);
      border-bottom: 1px solid rgba(212, 155, 80, 0.35);
      box-shadow: 0 4px 24px rgba(184, 107, 88, 0.08), inset 0 1px 0 #ffffff;
      margin-top: 8px;
      margin-bottom: 8px;
      mask-image: linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%);
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%);

      .ribbon-glow-line {
        position: absolute;
        left: 0;
        right: 0;
        height: 1px;
        background: linear-gradient(90deg, transparent 0%, #dfb25d 30%, #fff3c4 50%, #dfb25d 70%, transparent 100%);
        opacity: 0.75;

        &.top-line { top: 0; }
        &.bottom-line { bottom: 0; }
      }

      .velocity-track {
        display: flex;
        white-space: nowrap;
        user-select: none;
        pointer-events: none;
        overflow: hidden;

        &.track-1 .track-inner {
          display: flex;
          flex-shrink: 0;
          gap: 32px;
          animation: marqueeLeft 34s linear infinite;
        }

        &.track-2 .track-inner {
          display: flex;
          flex-shrink: 0;
          gap: 32px;
          animation: marqueeRight 38s linear infinite;
        }

        .ribbon-phrase {
          font-family: var(--font-royal);
          font-size: clamp(12.5px, 1.6vw, 15px);
          font-weight: 700;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: #6e2333;
          text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8), 0 0 12px rgba(223, 178, 93, 0.25);

          &.sub-phrase {
            font-family: var(--font-sans);
            font-size: clamp(11px, 1.3vw, 13px);
            font-weight: 600;
            letter-spacing: 0.18em;
            color: #944d5c;
          }
        }
      }
    }

    @keyframes marqueeLeft {
      0% { transform: translate3d(0, 0, 0); }
      100% { transform: translate3d(-50%, 0, 0); }
    }

    @keyframes marqueeRight {
      0% { transform: translate3d(-50%, 0, 0); }
      100% { transform: translate3d(0, 0, 0); }
    }

    /* Section 3: Ceremony & Reception Venues */
    .action-suite-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 28px;
      width: 100%;
      max-width: 1040px;

      @media (min-width: 901px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        align-items: stretch;
      }

      .suite-card {
        opacity: 0.88;
        transform: translate3d(0, 24px, 0);
        transition:
          opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1),
          transform 0.7s cubic-bezier(0.16, 1, 0.3, 1),
          box-shadow 0.25s ease-out;
      }

      .reception-venue-card {
        transition-delay: 0.14s;
      }

      &.is-revealed .suite-card {
        opacity: 1;
        transform: translate3d(0, 0, 0);
      }
    }

    .suite-card {
      padding: 38px 30px 32px;
      border-radius: 28px;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
      text-align: left;
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease-out;
      position: relative;

      &.rsvp-suite-card {
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 248, 242, 0.88) 100%);
        border: 1.5px solid rgba(26, 115, 76, 0.38);
        box-shadow: 0 24px 54px rgba(184, 107, 88, 0.15), 0 8px 24px rgba(26, 115, 76, 0.08), inset 0 1.5px 0 #ffffff;

        &:hover {
          box-shadow: 0 30px 72px rgba(184, 107, 88, 0.22), 0 0 40px rgba(46, 196, 134, 0.25);
        }
      }

      &.venue-suite-card {
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 246, 240, 0.88) 100%);
        border: 1.5px solid rgba(212, 155, 80, 0.45);
        border-radius: 44px 44px 28px 28px;
        box-shadow: 0 24px 54px rgba(184, 107, 88, 0.16), inset 0 1.5px 0 #ffffff;

        &:hover {
          box-shadow: 0 30px 72px rgba(184, 107, 88, 0.24), 0 0 40px rgba(223, 178, 93, 0.25);
        }
      }
    }

    /* 3D Sculpted Royal Wax Seal */
    .wax-seal-ornament {
      position: absolute;
      top: -18px;
      right: 28px;
      z-index: 10;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      align-items: center;

      .wax-seal-stamp {
        width: 58px;
        height: 58px;
        border-radius: 50% / 48% 52% 49% 51%;
        background: radial-gradient(circle at 35% 35%, #a61c36 0%, #750f24 55%, #420410 100%);
        box-shadow: 0 8px 22px rgba(100, 10, 25, 0.45), inset 0 2px 4px rgba(255, 255, 255, 0.45), inset 0 -3px 6px rgba(0, 0, 0, 0.6);
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .wax-outer-rim {
        position: absolute;
        inset: 2px;
        border-radius: 50%;
        border: 1.2px solid rgba(255, 216, 133, 0.35);
      }

      .wax-inner-bed {
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .wax-crest-svg {
        width: 100%;
        height: 100%;
      }

      .wax-monogram {
        font-family: var(--font-royal);
        font-size: 14px;
        font-weight: 800;
        fill: #ffd885;
        letter-spacing: 0.05em;
        filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.7));
      }

      .wax-gloss-highlight {
        position: absolute;
        top: 6px;
        left: 10px;
        width: 18px;
        height: 10px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: rotate(-30deg);
        filter: blur(1.5px);
      }

      .wax-seal-ribbons {
        position: absolute;
        top: 36px;
        display: flex;
        gap: 6px;
        z-index: -1;
      }

      .wax-ribbon {
        width: 14px;
        height: 38px;
        background: linear-gradient(180deg, #750f24 0%, #4a0614 100%);
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
        clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 50% 80%, 0% 100%);
        transform-origin: top center;

        &.ribbon-left {
          transform: rotate(-14deg);
          animation: ribbonFlutterLeft 4.5s ease-in-out infinite alternate;
        }

        &.ribbon-right {
          background: linear-gradient(180deg, #8a152d 0%, #540817 100%);
          transform: rotate(14deg);
          animation: ribbonFlutterRight 5s ease-in-out infinite alternate;
        }
      }

      @keyframes ribbonFlutterLeft {
        0% { transform: rotate(-14deg); }
        50% { transform: rotate(-9deg) skewX(2deg); }
        100% { transform: rotate(-16deg) skewX(-2deg); }
      }

      @keyframes ribbonFlutterRight {
        0% { transform: rotate(14deg); }
        50% { transform: rotate(18deg) skewX(-2deg); }
        100% { transform: rotate(11deg) skewX(2deg); }
      }
    }

    .suite-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;

      .badge-icon {
        width: 14px;
        height: 14px;
      }

      &.emerald-badge {
        background: rgba(26, 115, 76, 0.12);
        border: 1px solid rgba(26, 115, 76, 0.38);
        color: #0e4f32;
      }

      &.gold-badge {
        background: rgba(240, 180, 160, 0.25);
        border: 1px solid rgba(190, 110, 75, 0.35);
        color: #6e2333;
      }
    }

    .suite-title {
      font-family: var(--font-royal);
      font-size: clamp(21px, 4.2vw, 25px);
      font-weight: 700;
      color: #2b0e16;
      line-height: 1.25;
    }

    .suite-desc {
      font-family: var(--font-sans);
      font-size: 13.5px;
      color: #54212d;
      line-height: 1.55;
    }

    /* Imperial Hairline Underline Form */
    .rsvp-inline-form {
      display: flex;
      flex-direction: column;
      gap: 18px;
      width: 100%;
      margin-top: 6px;
    }

    .imperial-field-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 100%;
    }

    .imperial-field-label {
      font-family: var(--font-royal);
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #5c1e28;
    }

    .hairline-input-wrap {
      position: relative;
      width: 100%;
    }

    .imperial-hairline-input {
      width: 100%;
      padding: 10px 4px;
      background: transparent;
      border: none;
      border-bottom: 1.5px solid rgba(212, 155, 80, 0.45);
      color: #2b0e16;
      font-family: var(--font-serif);
      font-size: 16px;
      outline: none;
      transition: border-color 0.25s ease;

      &:focus {
        border-color: #a6651b;
      }

      &::placeholder {
        color: rgba(84, 33, 45, 0.4);
        font-family: var(--font-sans);
        font-size: 14px;
      }
    }

    .hairline-glow-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 2px;
      background: linear-gradient(90deg, transparent, #dfb25d 50%, transparent);
      transform: scaleX(0);
      transform-origin: center;
      transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
      box-shadow: 0 0 10px rgba(223, 178, 93, 0.8);
      pointer-events: none;
    }

    .imperial-hairline-input:focus + .hairline-glow-bar {
      transform: scaleX(1);
    }

    .field-error {
      font-family: var(--font-sans);
      font-size: 12px;
      color: #c92a2a;
      font-weight: 600;
    }

    /* Velvet Attendance Badges */
    .velvet-badge-toggle {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .velvet-badge-btn {
      flex: 1;
      min-width: 140px;
      padding: 12px 16px;
      border-radius: 14px;
      background: #ffffff;
      border: 1.5px solid rgba(212, 155, 80, 0.38);
      color: #54212d;
      font-family: var(--font-royal);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(184, 107, 88, 0.08);
      transition: all 0.25s ease;

      .velvet-icon {
        font-size: 14px;
      }

      &.emerald-velvet:hover,
      &.emerald-velvet.active {
        background: linear-gradient(135deg, #093c24 0%, #13663e 50%, #0a331f 100%);
        border-color: #2ec486;
        color: #ffffff;
        box-shadow: 0 8px 24px rgba(19, 102, 62, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.35);
      }

      &.rose-velvet:hover,
      &.rose-velvet.active {
        background: linear-gradient(135deg, #6b1d2e 0%, #8c2e42 50%, #521220 100%);
        border-color: #dfb25d;
        color: #ffffff;
        box-shadow: 0 8px 24px rgba(140, 46, 66, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.35);
      }
    }

    /* Kerala Sovereign Minted Coins */
    .count-label-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .seat-count-tag {
      font-family: var(--font-sans);
      font-size: 11.5px;
      font-weight: 700;
      color: #0e4f32;
      background: rgba(26, 115, 76, 0.12);
      border: 1px solid rgba(26, 115, 76, 0.3);
      padding: 2px 10px;
      border-radius: 12px;
    }

    .sovereign-coins-row {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
      margin-top: 4px;
    }

    .sovereign-coin-btn {
      width: 54px;
      height: 54px;
      border-radius: 50%;
      background: linear-gradient(135deg, #ffffff 0%, #fff4db 50%, #fae2b8 100%);
      border: 1.5px solid rgba(212, 155, 80, 0.55);
      box-shadow: 0 6px 16px rgba(184, 107, 88, 0.12), inset 0 1px 0 #ffffff;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      position: relative;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);

      .coin-face {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .coin-num {
        font-family: var(--font-royal);
        font-size: 16px;
        font-weight: 800;
        color: #54212d;
        line-height: 1;
      }

      .coin-sub {
        font-family: var(--font-sans);
        font-size: 8px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #7d3343;
        margin-top: 1px;
      }

      &:hover {
        transform: translateY(-2px) scale(1.05);
        border-color: rgba(212, 155, 80, 0.85);
        box-shadow: 0 8px 20px rgba(184, 107, 88, 0.2);
      }

      &.active {
        background: linear-gradient(135deg, #093c24 0%, #13663e 50%, #0a331f 100%);
        border-color: #2ec486;
        box-shadow: 0 8px 24px rgba(19, 102, 62, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.4);
        transform: scale(1.1) translateY(-2px);

        .coin-num {
          color: #ffd885;
          text-shadow: 0 0 8px rgba(255, 216, 133, 0.6);
        }

        .coin-sub {
          color: #ffffff;
        }
      }
    }

    /* Grand Emerald Velvet WhatsApp CTA */
    .rsvp-submit-actions {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin-top: 8px;
      width: 100%;
    }

    .grand-cta-border-wrap {
      position: relative;
      width: 100%;
      border-radius: 36px;
      padding: 2px;
      overflow: hidden;
      box-shadow: 0 12px 32px rgba(19, 102, 62, 0.35);

      .star-border-beam {
        position: absolute;
        inset: 0;
        border-radius: inherit;
        border: 1.5px solid rgba(46, 196, 134, 0.65);
        pointer-events: none;
      }
    }

    .grand-emerald-cta-btn {
      width: 100%;
      padding: 16px 22px;
      border-radius: 34px;
      background: linear-gradient(135deg, #08331f 0%, #105934 50%, #082d1c 100%);
      border: 1px solid rgba(46, 196, 134, 0.6);
      color: #ffffff;
      font-family: var(--font-royal);
      font-size: clamp(12px, 2.2vw, 13.5px);
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: center;
      gap: 10px;
      cursor: pointer;
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
      position: relative;
      z-index: 1;
      overflow: hidden;
      transition: all 0.25s ease;

      &:hover:not(:disabled) {
        transform: translateY(-1px);
        background: linear-gradient(135deg, #0d462b 0%, #157343 50%, #0a3a24 100%);
      }

      &:disabled {
        opacity: 0.6;
        cursor: wait;
      }

      .wa-btn-icon {
        width: 20px;
        height: 20px;
        flex-shrink: 0;
        fill: #ffd885;
        filter: drop-shadow(0 0 6px rgba(255, 216, 133, 0.6));
      }

      .cta-text {
        white-space: nowrap;
      }
    }

    /* Live WhatsApp Message Preview */
    .live-scroll-preview {
      width: 100%;
      border-radius: 14px;
      background: rgba(255, 252, 245, 0.95);
      border: 1.2px dashed rgba(212, 155, 80, 0.55);
      padding: 14px 16px;
      font-family: var(--font-sans);
      box-shadow: 0 4px 14px rgba(184, 107, 88, 0.08);

      .preview-badge {
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: #8c4e14;
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 6px;

        .preview-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #2ec486;
          box-shadow: 0 0 6px #2ec486;
        }
      }

      .preview-quote-box {
        font-size: 12.5px;
        color: #3d141e;
        line-height: 1.55;

        strong {
          color: #2b0e16;
        }
        em {
          color: #0e4f32;
          font-style: normal;
          font-weight: 600;
        }
      }
    }

    .quick-tap-rsvp-link {
      font-family: var(--font-sans);
      font-size: 12px;
      color: #0e4f32;
      font-weight: 700;
      text-decoration: none;
      transition: color 0.2s ease;

      &:hover {
        color: #18734c;
        text-decoration: underline;
      }
    }

    /* Confirmed Panel */
    .rsvp-confirmed-panel {
      display: flex;
      flex-direction: column;
      gap: 16px;
      width: 100%;
      padding: 24px;
      border-radius: 20px;
      background: #ffffff;
      border: 1.5px solid rgba(26, 115, 76, 0.45);
      box-shadow: 0 10px 30px rgba(26, 115, 76, 0.12);
    }

    .confirmed-header {
      display: flex;
      align-items: center;
      gap: 14px;

      .confirmed-check-icon {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: #18734c;
        color: #ffffff;
        font-size: 20px;
        font-weight: 800;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .confirmed-title {
        font-family: var(--font-royal);
        font-size: 19px;
        font-weight: 700;
        color: #2b0e16;
      }

      .confirmed-subtitle {
        font-family: var(--font-sans);
        font-size: 13px;
        color: #54212d;
      }
    }

    .confirmed-summary-box {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-family: var(--font-sans);
      font-size: 13px;

      .summary-line {
        display: flex;
        gap: 8px;
      }
      .sum-label {
        color: #7d3343;
        font-weight: 600;
      }
      .sum-val {
        color: #2b0e16;
        font-weight: 600;
      }
    }

    .confirmed-action-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 6px;
    }

    .resend-wa-btn {
      padding: 10px 20px;
      border-radius: 24px;
      background: linear-gradient(135deg, #18734c 0%, #0d4a2f 100%);
      border: 1px solid #2ec486;
      color: #ffffff;
      font-family: var(--font-sans);
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        background: #20875b;
      }
    }

    .edit-rsvp-btn {
      background: none;
      border: 1.5px solid rgba(26, 115, 76, 0.45);
      border-radius: 24px;
      padding: 10px 18px;
      color: #0e4f32;
      font-family: var(--font-sans);
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;

      &:hover {
        color: #ffffff;
        background: #18734c;
      }
    }

    /* Cathedral Venue Card */
    .venue-facade-banner {
      width: 100%;
      height: 75px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: -10px;
      margin-bottom: 2px;

      .venue-facade-svg {
        width: 100%;
        max-width: 260px;
        height: 100%;
      }
    }

    .suite-venue-address {
      font-family: var(--font-sans);
      font-size: 13.5px;
      font-weight: 700;
      color: #7d3343;
      letter-spacing: 0.04em;
    }

    /* Venue Highlights & Schedule Pills */
    .venue-highlights-pill-box {
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: 100%;
      margin: 4px 0;
    }

    .venue-hl-row {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 12px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.7);
      border: 1px solid rgba(212, 155, 80, 0.28);
      box-shadow: 0 2px 6px rgba(184, 107, 88, 0.05);

      .hl-badge {
        font-family: var(--font-royal);
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.08em;
        padding: 3px 8px;
        border-radius: 8px;
        background: linear-gradient(135deg, #093c24 0%, #13663e 100%);
        color: #ffffff;
        box-shadow: 0 2px 8px rgba(19, 102, 62, 0.25);
        flex-shrink: 0;
      }

      .hl-desc {
        font-family: var(--font-sans);
        font-size: 12px;
        font-weight: 600;
        color: #3d141e;
      }
    }

    /* Stylized Mini Map Card */
    .venue-mini-map-preview {
      width: 100%;
      height: 110px;
      border-radius: 16px;
      background: linear-gradient(135deg, #fbf4ea 0%, #fae6d8 50%, #f5d4c2 100%);
      border: 1.2px solid rgba(212, 155, 80, 0.45);
      box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.04), 0 6px 18px rgba(184, 107, 88, 0.1);
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 10px 14px;

      .map-bg-pattern {
        position: absolute;
        inset: 0;
        opacity: 0.08;
        background-image: radial-gradient(#96601a 1px, transparent 1px);
        background-size: 12px 12px;
        pointer-events: none;
      }

      .map-compass-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 10px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.85);
        border: 1px solid rgba(212, 155, 80, 0.35);
        font-size: 10.5px;
        font-weight: 700;
        color: #6e2333;
        width: fit-content;
        z-index: 2;
      }

      .map-live-beacon {
        position: absolute;
        top: 44%;
        left: 76%;
        transform: translate(-50%, -50%);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 3;

        .beacon-pin-head {
          font-size: 22px;
          filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.3));
          position: relative;
          z-index: 2;
        }

        .beacon-wave {
          position: absolute;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          border: 1.5px solid rgba(212, 155, 80, 0.8);
          animation: beaconPulse 2s ease-out infinite;

          &.wave-2 {
            animation-delay: 0.7s;
          }
        }
      }

      .map-caption {
        font-family: var(--font-sans);
        font-size: 11px;
        color: #54212d;
        z-index: 2;
        background: rgba(255, 255, 255, 0.75);
        padding: 2px 8px;
        border-radius: 8px;
        width: fit-content;
      }
    }

    @keyframes beaconPulse {
      0% { transform: scale(0.5); opacity: 1; }
      100% { transform: scale(2.2); opacity: 0; }
    }

    .venue-action-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
      margin-top: auto;
      padding-top: 14px;
      width: 100%;
    }

    .primary-venue-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 14px 26px;
      border-radius: 32px;
      background: linear-gradient(135deg, #ffffff 0%, #fae2d6 100%);
      border: 1px solid rgba(212, 155, 80, 0.55);
      color: #3b141d;
      font-family: var(--font-sans);
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.03em;
      text-decoration: none;
      box-shadow: 0 8px 24px rgba(184, 107, 88, 0.15), inset 0 1px 0 #ffffff;
      cursor: pointer;
      position: relative;
      z-index: 1;
      transition: all 0.25s ease;

      &:hover {
        transform: translateY(-2px);
        border-color: rgba(212, 155, 80, 0.85);
        box-shadow: 0 12px 30px rgba(184, 107, 88, 0.22);
      }

      .nav-icon {
        width: 17px;
        height: 17px;
        stroke: #a6651b;
      }
    }

    .copy-address-btn {
      background: #ffffff;
      border: 1.5px solid rgba(212, 155, 80, 0.45);
      border-radius: 32px;
      padding: 12px 20px;
      color: #54212d;
      font-family: var(--font-sans);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(184, 107, 88, 0.08);
      transition: all 0.25s ease;

      &:hover {
        background: #fae2d6;
        color: #2b0e16;
      }
    }

    /* Section 4: Photo Gallery Section */
    .photo-gallery-section {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 36px;
    }

    .section-title-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 8px;
      max-width: 700px;
    }

    .section-eyebrow {
      font-family: var(--font-sans);
      font-size: 12px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: #96601a;
      font-weight: 700;
    }

    .section-heading {
      font-family: var(--font-royal);
      font-size: clamp(28px, 6vw, 44px);
      font-weight: 700;
      color: #2b0e16;
      letter-spacing: 0.04em;
    }

    .launch-lens-page-btn {
      margin-top: 10px;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 12px 26px;
      border-radius: 999px;
      background: #2b0e16;
      border: 1px solid rgba(223, 178, 93, 0.55);
      color: #fbf3e6;
      font-family: var(--font-sans);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      text-decoration: none;
      box-shadow: 0 10px 26px rgba(43, 14, 22, 0.18);
      transition: transform 0.25s ease, background-color 0.25s ease;

      &:hover {
        transform: translateY(-2px);
        background: #421622;
      }
    }

    .section-subtext {
      font-family: var(--font-sans);
      font-size: 14px;
      color: #54212d;
      line-height: 1.6;
    }

    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: 28px;
      width: 100%;
      position: relative;

      .photo-card {
        transition: transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), filter 0.3s ease, opacity 0.3s ease, box-shadow 0.3s ease;
      }

      &.has-hover .photo-card.blurred {
        filter: blur(2.5px) grayscale(15%);
        opacity: 0.55;
        transform: scale(0.97) !important;
      }

      .photo-card.focused {
        filter: none;
        opacity: 1;
        z-index: 6;
        border-color: rgba(212, 155, 80, 0.9);
        box-shadow: 0 30px 75px rgba(184, 107, 88, 0.28), 0 0 45px rgba(223, 178, 93, 0.35);
      }
    }

    .photo-card {
      position: relative;
      border-radius: 24px;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 245, 240, 0.88) 100%);
      border: 1.5px solid rgba(212, 155, 80, 0.45);
      box-shadow: 0 18px 42px rgba(184, 107, 88, 0.14), inset 0 1.5px 0 #ffffff;
      overflow: hidden;
      cursor: pointer;
      min-height: 350px;
      content-visibility: auto;
      contain-intrinsic-size: auto 350px;
      transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1), filter 0.3s ease, opacity 0.3s ease;

      &:hover {
        border-color: rgba(212, 155, 80, 0.85);

        .custom-photo-img {
          transform: scale(1.05);
        }

        .frame-shimmer {
          transform: translateX(100%);
        }

        .tap-hint {
          color: #8c4e14;
          transform: translateX(4px);
        }
      }

      &.portrait {
        min-height: 390px;
      }
    }

    /* Baroque 24K Gold Corner Rosettes */
    .baroque-corner {
      position: absolute;
      width: 28px;
      height: 28px;
      pointer-events: none;
      z-index: 4;

      .corner-svg {
        width: 100%;
        height: 100%;
      }

      &.tl { top: 8px; left: 8px; }
      &.tr { top: 8px; right: 8px; }
      &.bl { bottom: 8px; left: 8px; }
      &.br { bottom: 8px; right: 8px; }
    }

    .photo-frame-content {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
    }

    .custom-photo-img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .luxury-placeholder-art {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      background: radial-gradient(circle at center, rgba(255, 248, 242, 0.98) 0%, rgba(250, 226, 215, 0.92) 100%);

      .art-silhouette-canvas {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 140px;
        height: 140px;
      }

      .art-svg {
        width: 100%;
        height: 100%;
        filter: drop-shadow(0 4px 12px rgba(184, 107, 88, 0.25));
      }

      .placeholder-badge {
        font-family: var(--font-royal);
        font-size: 10.5px;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        padding: 5px 16px;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.85);
        border: 1px solid rgba(190, 110, 75, 0.4);
        color: #6e2333;
        font-weight: 700;
        box-shadow: 0 4px 12px rgba(184, 107, 88, 0.1);
      }
    }

    .frame-shimmer {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.45), transparent);
      transform: translateX(-100%);
      transition: transform 0.8s ease-in-out;
      pointer-events: none;
    }

    .photo-caption-bar {
      position: relative;
      z-index: 3;
      padding: 28px 20px 18px;
      background: linear-gradient(180deg, transparent 0%, rgba(255, 255, 255, 0.96) 65%);
      border-top: 1px solid rgba(212, 155, 80, 0.25);
      display: flex;
      flex-direction: column;
      gap: 4px;
      text-align: left;
    }

    .photo-frame-content.has-photo .photo-caption-bar {
      padding-top: 38px;
      border-top: none;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, 0) 0%,
        rgba(255, 250, 246, 0.82) 36%,
        rgba(255, 255, 255, 0.96) 68%
      );
    }

    .photo-card-title {
      font-family: var(--font-royal);
      font-size: 18px;
      font-weight: 700;
      color: #2b0e16;
    }

    .photo-card-sub {
      font-family: var(--font-caveat);
      font-size: 17px;
      color: #7d3343;
    }

    .tap-hint {
      font-family: var(--font-sans);
      font-size: 11.5px;
      color: #8c4e14;
      margin-top: 4px;
      font-weight: 700;
      transition: all 0.25s ease;
    }

    /* Section 5: Ceremony Details Section */
    .ceremony-details-section {
      width: 100%;
      max-width: 860px;
    }

    .ceremony-card {
      position: relative;
      padding: 44px 36px;
      border-radius: 28px;
      background: rgba(255, 255, 255, 0.95);
      border: 1.5px solid rgba(212, 155, 80, 0.42);
      box-shadow: 0 20px 44px rgba(184, 107, 88, 0.14), inset 0 1.5px 0 #ffffff;
      text-align: center;
      content-visibility: auto;
      contain-intrinsic-size: auto 420px;
      transition: transform 0.25s ease-out;
    }

    .auspicious-banner {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      margin-bottom: 14px;

      .malayalam-script {
        font-family: var(--font-chilanka);
        font-size: clamp(28px, 6vw, 42px);
        font-weight: 700;
        color: #691d2d;
      }

      .banner-sub {
        font-family: var(--font-sans);
        font-size: 12px;
        letter-spacing: 0.18em;
        text-transform: uppercase;
        color: #96601a;
        font-weight: 700;
      }
    }

    .ceremony-lead {
      font-family: var(--font-caveat);
      font-size: clamp(19px, 4vw, 24px);
      color: #54212d;
      max-width: 620px;
      margin: 0 auto 36px;
      line-height: 1.4;
    }

    .ceremony-highlights-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 22px;
    }

    .highlight-item {
      padding: 24px 18px;
      border-radius: 18px;
      background: #ffffff;
      border: 1.5px solid rgba(212, 155, 80, 0.35);
      box-shadow: 0 8px 20px rgba(184, 107, 88, 0.08);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;

      .hl-icon {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        background: rgba(240, 180, 160, 0.25);
        border: 1px solid rgba(190, 110, 75, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 4px;

        svg {
          width: 22px;
          height: 22px;
          stroke: #a6651b;
        }
      }

      .hl-title {
        font-family: var(--font-royal);
        font-size: 15px;
        font-weight: 700;
        color: #2b0e16;
      }

      .hl-value {
        font-family: var(--font-sans);
        font-size: 15px;
        font-weight: 700;
        color: #7d3343;
      }

      .hl-note {
        font-family: var(--font-sans);
        font-size: 12.5px;
        color: #54212d;
      }
    }

    /* Reception Venue Card Courtyard Artwork & Lamp Animations */
    .reception-facade-banner {
      .hanging-lamp-group {
        transform-box: view-box;
        animation: lampSway 3.6s ease-in-out infinite alternate;

        &.lamp-left {
          transform-origin: 68px 40px;
        }
        &.lamp-right {
          transform-origin: 212px 40px;
          animation-delay: -1.8s;
        }
      }

      .lamp-flame {
        transform-box: fill-box;
        transform-origin: center bottom;
        animation: flameFlicker 1.4s ease-in-out infinite alternate;
      }

      .lamp-glow {
        transform-box: fill-box;
        transform-origin: center;
        animation: flameAura 2s ease-in-out infinite alternate;
      }

      .fairy-light {
        animation: fairyTwinkle 2.4s ease-in-out infinite alternate;
        &.l1 { animation-delay: 0s; }
        &.l2 { animation-delay: 0.4s; }
        &.l3 { animation-delay: 0.8s; }
        &.l4 { animation-delay: 1.2s; }
        &.l5 { animation-delay: 1.6s; }
        &.l6 { animation-delay: 2.0s; }
      }
    }

    .reception-badge-pill {
      background: linear-gradient(135deg, #6e1a2b 0%, #9b3044 100%) !important;
      box-shadow: 0 2px 8px rgba(110, 26, 43, 0.28) !important;
    }

    .reception-map-preview {
      background: linear-gradient(135deg, #f9f3eb 0%, #f5e6d3 55%, #edd4bd 100%) !important;
    }

    @keyframes lampSway {
      0% { transform: rotate(-4.5deg); }
      100% { transform: rotate(4.5deg); }
    }

    @keyframes flameFlicker {
      0% { transform: scaleY(0.92) scaleX(0.95); opacity: 0.85; }
      50% { transform: scaleY(1.12) scaleX(1.06); opacity: 1; }
      100% { transform: scaleY(0.96) scaleX(1.02); opacity: 0.92; }
    }

    @keyframes flameAura {
      0% { transform: scale(0.88); opacity: 0.3; }
      100% { transform: scale(1.25); opacity: 0.65; }
    }

    @keyframes fairyTwinkle {
      0% { opacity: 0.35; }
      100% { opacity: 1; }
    }

    /* Animated Journey Bridge between Muhurtham & Reception */
    .functions-journey-bridge {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      margin: 28px auto;
      padding: 10px 18px;
      max-width: 720px;
      opacity: 0.35;
      transform: translate3d(0, 18px, 0) scale(0.96);
      transition: opacity 0.75s cubic-bezier(0.16, 1, 0.3, 1), transform 0.75s cubic-bezier(0.16, 1, 0.3, 1);

      &.is-revealed {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);

        .bridge-traveler {
          animation: bridgeTraveler 3.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
        }
      }

      .bridge-stop {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 14px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.88);
        border: 1px solid rgba(212, 155, 80, 0.45);
        box-shadow: 0 4px 14px rgba(184, 107, 88, 0.12);
        font-family: var(--font-sans);
        font-size: 11.5px;
        font-weight: 700;
        color: #54212d;
        white-space: nowrap;

        .stop-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #b57424;
          box-shadow: 0 0 8px rgba(181, 116, 36, 0.55);

          &.end-dot {
            background: #6e1a2b;
            box-shadow: 0 0 8px rgba(110, 26, 43, 0.55);
          }
        }
      }

      .bridge-rail {
        position: relative;
        flex: 1;
        min-width: 60px;
        height: 16px;
        display: flex;
        align-items: center;

        .bridge-line {
          width: 100%;
          height: 2px;
          background-image: linear-gradient(90deg, rgba(181, 116, 36, 0.75) 55%, transparent 55%);
          background-size: 12px 2px;
          animation: routeFlow 1.6s linear infinite;
        }

        .bridge-traveler {
          position: absolute;
          left: 0;
          top: 50%;
          transform: translate3d(0, -50%, 0);
          font-size: 14px;
          color: #9e6014;
          text-shadow: 0 0 10px rgba(223, 178, 93, 0.9);
          pointer-events: none;
        }
      }

      @media (max-width: 640px) {
        flex-direction: column;
        gap: 8px;

        .bridge-rail {
          width: 2px;
          min-width: 2px;
          height: 36px;
          flex: none;

          .bridge-line {
            width: 2px;
            height: 100%;
            background-image: linear-gradient(180deg, rgba(181, 116, 36, 0.75) 55%, transparent 55%);
            background-size: 2px 10px;
          }

          .bridge-traveler {
            display: none;
          }
        }
      }
    }

    @keyframes routeFlow {
      0% { background-position: 0 0; }
      100% { background-position: 24px 0; }
    }

    @keyframes bridgeTraveler {
      0% { left: 0%; opacity: 0; }
      15% { opacity: 1; }
      85% { opacity: 1; }
      100% { left: calc(100% - 12px); opacity: 0; }
    }

    /* Chapter II: Grand Wedding Reception Evening Velvet Card */
    .ceremony-details-section {
      max-width: 920px;
    }

    .reception-showcase-card {
      position: relative;
      background: linear-gradient(148deg, #270c14 0%, #3d1420 52%, #19070d 100%) !important;
      border: 1.5px solid rgba(223, 178, 93, 0.52);
      box-shadow:
        0 28px 64px rgba(34, 8, 15, 0.34),
        0 0 42px rgba(223, 178, 93, 0.16),
        inset 0 1.5px 0 rgba(255, 240, 200, 0.22);
      color: #fbf3e6;
      overflow: hidden;
      opacity: 0.78;
      transform: translate3d(0, 34px, 0) scale(0.975);
      transition:
        opacity 0.85s cubic-bezier(0.16, 1, 0.3, 1),
        transform 0.85s cubic-bezier(0.16, 1, 0.3, 1),
        box-shadow 0.3s ease;

      &.is-revealed {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);

        .reception-hl-item {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }
      }

      &:hover {
        box-shadow:
          0 34px 76px rgba(34, 8, 15, 0.42),
          0 0 54px rgba(223, 178, 93, 0.26),
          inset 0 1.5px 0 rgba(255, 240, 200, 0.32);
      }
    }

    .reception-orbit-glow {
      position: absolute;
      inset: -1px;
      border-radius: inherit;
      pointer-events: none;
      border: 1px solid rgba(250, 224, 154, 0.25);
      box-shadow: inset 0 0 28px rgba(223, 178, 93, 0.08);
      z-index: 1;
    }

    .reception-sparks-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
      z-index: 1;

      .rec-spark {
        position: absolute;
        color: #fae09a;
        opacity: 0;
        will-change: transform, opacity;
        animation: receptionSparkRise 6s ease-in-out infinite;

        &.s1 { left: 12%; bottom: 10%; font-size: 10px; animation-delay: 0s; }
        &.s2 { left: 26%; bottom: 5%; font-size: 12px; animation-delay: 1.4s; }
        &.s3 { left: 45%; bottom: 8%; font-size: 14px; animation-delay: 2.7s; }
        &.s4 { left: 68%; bottom: 6%; font-size: 11px; animation-delay: 0.9s; }
        &.s5 { left: 82%; bottom: 12%; font-size: 13px; animation-delay: 3.3s; }
        &.s6 { left: 91%; bottom: 4%; font-size: 9px; animation-delay: 4.5s; }
      }
    }

    @keyframes receptionSparkRise {
      0% {
        opacity: 0;
        transform: translate3d(0, 12px, 0) scale(0.7);
      }
      25% {
        opacity: 0.72;
      }
      75% {
        opacity: 0.5;
      }
      100% {
        opacity: 0;
        transform: translate3d(8px, -110px, 0) scale(1.15);
      }
    }

    .corner-lantern {
      position: absolute;
      top: 0;
      width: 52px;
      height: 78px;
      pointer-events: none;
      z-index: 2;
      transform-origin: top center;
      animation: cornerLanternSway 4.2s ease-in-out infinite alternate;

      &.left-lantern {
        left: 22px;
      }

      &.right-lantern {
        right: 22px;
        animation-delay: -2.1s;
      }

      .lantern-flame-pulse {
        transform-box: fill-box;
        transform-origin: center bottom;
        animation: flameFlicker 1.3s ease-in-out infinite alternate;
      }

      .lantern-aura-pulse {
        transform-box: fill-box;
        transform-origin: center;
        animation: flameAura 2s ease-in-out infinite alternate;
      }

      @media (max-width: 640px) {
        width: 36px;
        height: 54px;
        &.left-lantern { left: 8px; }
        &.right-lantern { right: 8px; }
      }
    }

    @keyframes cornerLanternSway {
      0% { transform: rotate(-3.5deg); }
      100% { transform: rotate(3.5deg); }
    }

    .reception-chapter-pill {
      position: relative;
      z-index: 3;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 18px;
      border-radius: 999px;
      background: rgba(250, 224, 154, 0.14);
      border: 1px solid rgba(250, 224, 154, 0.38);
      color: #fae09a;
      font-family: var(--font-sans);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      margin-bottom: 14px;

      .pill-spark {
        font-size: 10px;
        color: #dfb25d;
      }

      @media (max-width: 640px) {
        font-size: 9.5px;
        letter-spacing: 0.1em;
        padding: 5px 12px;
        white-space: nowrap;
      }
    }

    .reception-banner {
      position: relative;
      z-index: 3;

      .reception-malayalam {
        color: #fae09a !important;
        text-shadow: 0 2px 14px rgba(250, 224, 154, 0.25);
      }

      .reception-banner-sub {
        color: #e6c687 !important;
      }
    }

    .reception-lead {
      position: relative;
      z-index: 3;
      color: rgba(251, 243, 230, 0.9) !important;
    }

    .reception-highlights-grid {
      position: relative;
      z-index: 3;
    }

    .reception-hl-item {
      background: rgba(255, 248, 236, 0.08) !important;
      border: 1px solid rgba(223, 178, 93, 0.34) !important;
      box-shadow: 0 10px 26px rgba(0, 0, 0, 0.24) !important;
      opacity: 0;
      transform: translate3d(0, 26px, 0);
      transition:
        opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1),
        transform 0.65s cubic-bezier(0.16, 1, 0.3, 1),
        filter 0.3s ease,
        box-shadow 0.3s ease !important;

      &.delay-1 { transition-delay: 0.08s; }
      &.delay-2 { transition-delay: 0.20s; }
      &.delay-3 { transition-delay: 0.32s; }

      &:hover {
        background: rgba(255, 248, 236, 0.13) !important;
        border-color: rgba(250, 224, 154, 0.65) !important;
        box-shadow: 0 14px 32px rgba(0, 0, 0, 0.34), 0 0 20px rgba(223, 178, 93, 0.18) !important;
      }

      .reception-hl-icon {
        background: rgba(223, 178, 93, 0.18) !important;
        border-color: rgba(250, 224, 154, 0.45) !important;

        svg {
          stroke: #fae09a !important;
        }
      }

      .hl-title {
        color: #fae09a !important;
      }

      .hl-value {
        color: #ffffff !important;
      }

      .hl-note {
        color: rgba(251, 243, 230, 0.78) !important;
      }
    }

    .reception-actions-footer {
      position: relative;
      z-index: 3;
      margin-top: 32px;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px;

      .reception-map-cta {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 14px 26px;
        border-radius: 32px;
        background: linear-gradient(135deg, #fff5d6 0%, #f0c66f 100%);
        border: 1px solid rgba(255, 245, 214, 0.75);
        color: #2b0e16;
        font-family: var(--font-sans);
        font-size: 13.5px;
        font-weight: 800;
        letter-spacing: 0.03em;
        text-decoration: none;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);

        .nav-icon {
          width: 17px;
          height: 17px;
          stroke: #2b0e16;
        }

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 34px rgba(250, 224, 154, 0.3);
        }
      }

      .reception-cal-cta {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 14px 24px;
        border-radius: 32px;
        background: rgba(255, 248, 236, 0.1);
        border: 1.5px solid rgba(250, 224, 154, 0.45);
        color: #fae09a;
        font-family: var(--font-sans);
        font-size: 13.5px;
        font-weight: 700;
        letter-spacing: 0.03em;
        cursor: pointer;

        .nav-icon {
          width: 17px;
          height: 17px;
          stroke: #fae09a;
        }

        &:hover {
          background: rgba(255, 248, 236, 0.18);
          border-color: #fae09a;
        }
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .hanging-lamp-group,
      .lamp-flame,
      .lamp-glow,
      .fairy-light,
      .corner-lantern,
      .rec-spark,
      .bridge-line,
      .bridge-traveler {
        animation: none !important;
      }

      .reception-showcase-card,
      .reception-hl-item,
      .functions-journey-bridge,
      .action-suite-grid .suite-card {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
      }
    }

    /* Section 6: Itinerary Timeline */
    .itinerary-section {
      width: 100%;
      max-width: 760px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 40px;
    }

    .timeline-container {
      position: relative;
      width: 100%;
      padding: 20px 0;
    }

    .timeline-line {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: 2px;
      background: linear-gradient(180deg, transparent 0%, rgba(181, 116, 36, 0.6) 15%, rgba(181, 116, 36, 0.6) 85%, transparent 100%);
      transform: translateX(-50%);

      @media (max-width: 640px) {
        left: 20px;
      }
    }

    .timeline-item {
      position: relative;
      display: flex;
      align-items: center;
      margin-bottom: 34px;
      width: 50%;
      content-visibility: auto;
      contain-intrinsic-size: auto 130px;

      &.left-item {
        left: 0;
        padding-right: 36px;
        justify-content: flex-end;
        text-align: right;

        .timeline-dot {
          right: -10px;
        }

        @media (max-width: 640px) {
          width: 100%;
          left: 0;
          padding-right: 0;
          padding-left: 50px;
          justify-content: flex-start;
          text-align: left;

          .timeline-dot {
            left: 10px;
            right: auto;
          }
        }
      }

      &.right-item {
        left: 50%;
        padding-left: 36px;
        justify-content: flex-start;
        text-align: left;

        .timeline-dot {
          left: -10px;
        }

        @media (max-width: 640px) {
          width: 100%;
          left: 0;
          padding-left: 50px;

          .timeline-dot {
            left: 10px;
          }
        }
      }
    }

    .timeline-dot {
      position: absolute;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: #ffffff;
      border: 2.5px solid #a6651b;
      box-shadow: 0 0 10px rgba(166, 101, 27, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;

      .inner-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #a6651b;
      }

      &.special-gold-dot {
        border-color: #7d3343;
        box-shadow: 0 0 14px rgba(125, 51, 67, 0.4);

        .inner-dot {
          background: #7d3343;
        }
      }
    }

    .timeline-content {
      padding: 18px 24px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.95);
      border: 1.5px solid rgba(212, 155, 80, 0.38);
      box-shadow: 0 10px 26px rgba(184, 107, 88, 0.1);
      max-width: 320px;

      &.highlight-content {
        border-color: rgba(212, 155, 80, 0.7);
        background: linear-gradient(135deg, #ffffff 0%, #fff6f0 100%);
        box-shadow: 0 14px 34px rgba(184, 107, 88, 0.18);
      }

      .time-badge {
        display: inline-block;
        font-family: var(--font-sans);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.1em;
        color: #7d3343;
        margin-bottom: 6px;

        &.gold-time {
          color: #3b141d;
          background: rgba(240, 180, 160, 0.3);
          padding: 2px 8px;
          border-radius: 12px;
        }
      }

      .node-title {
        font-family: var(--font-royal);
        font-size: 16px;
        font-weight: 700;
        color: #2b0e16;
        margin-bottom: 4px;
      }

      .node-desc {
        font-family: var(--font-sans);
        font-size: 12.5px;
        color: #54212d;
        line-height: 1.45;
      }
    }

    /* Section 7: Story Milestones */
    .story-milestones-section {
      width: 100%;
      max-width: 920px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 32px;
    }

    .story-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 22px;
      width: 100%;
    }

    .story-card {
      padding: 30px 24px;
      border-radius: 20px;
      background: rgba(255, 255, 255, 0.95);
      border: 1.5px solid rgba(212, 155, 80, 0.38);
      box-shadow: 0 16px 36px rgba(184, 107, 88, 0.12), inset 0 1px 0 #ffffff;
      display: flex;
      flex-direction: column;
      gap: 10px;
      text-align: left;
      content-visibility: auto;
      contain-intrinsic-size: auto 240px;
      transition: transform 0.25s ease-out, border-color 0.25s ease;

      &:hover {
        border-color: rgba(212, 155, 80, 0.85);
        box-shadow: 0 24px 60px rgba(184, 107, 88, 0.22);
      }

      .story-chapter-num {
        font-family: var(--font-sans);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.2em;
        color: #96601a;
      }

      .story-heading {
        font-family: var(--font-royal);
        font-size: 19px;
        font-weight: 700;
        color: #2b0e16;
      }

      .story-text {
        font-family: var(--font-caveat);
        font-size: 19px;
        color: #3d141e;
        line-height: 1.45;
      }
    }

    /* Section 8: Guestbook & Wishes Wall */
    .guestbook-section {
      width: 100%;
      max-width: 820px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 28px;
    }

    .blessing-form-card {
      width: 100%;
      padding: 30px 28px;
      border-radius: 24px;
      background: rgba(255, 255, 255, 0.88);
      border: 1.5px solid rgba(212, 155, 80, 0.4);
      box-shadow: 0 16px 36px rgba(184, 107, 88, 0.14), inset 0 1px 0 #ffffff;
      display: flex;
      flex-direction: column;
      gap: 16px;
      content-visibility: auto;
      contain-intrinsic-size: auto 280px;
    }

    .form-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
    }

    .gold-input {
      flex: 1;
      min-width: 220px;
      padding: 13px 18px;
      border-radius: 12px;
      background: #ffffff;
      border: 1.5px solid rgba(212, 155, 80, 0.45);
      color: #2b0e16;
      font-family: var(--font-sans);
      font-size: 14px;
      outline: none;
      box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.02);
      transition: border-color 0.2s ease, box-shadow 0.2s ease;

      &:focus {
        border-color: #a6651b;
        box-shadow: 0 0 14px rgba(166, 101, 27, 0.25);
      }

      &::placeholder {
        color: rgba(84, 33, 45, 0.4);
      }
    }

    .reaction-picker {
      display: flex;
      gap: 6px;
    }

    .reaction-btn {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: #ffffff;
      border: 1.5px solid rgba(212, 155, 80, 0.35);
      font-size: 18px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s ease, border-color 0.2s ease;

      &:hover, &.active {
        transform: scale(1.15);
        border-color: #a6651b;
        background: rgba(240, 180, 160, 0.3);
      }
    }

    .gold-textarea {
      width: 100%;
      padding: 14px 18px;
      border-radius: 12px;
      background: #ffffff;
      border: 1.5px solid rgba(212, 155, 80, 0.45);
      color: #2b0e16;
      font-family: var(--font-sans);
      font-size: 14px;
      line-height: 1.5;
      outline: none;
      resize: vertical;
      box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.02);
      transition: border-color 0.2s ease, box-shadow 0.2s ease;

      &:focus {
        border-color: #a6651b;
        box-shadow: 0 0 14px rgba(166, 101, 27, 0.25);
      }

      &::placeholder {
        color: rgba(84, 33, 45, 0.4);
      }
    }

    .form-submit-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
    }

    .send-blessing-btn {
      padding: 13px 28px;
      border-radius: 30px;
      background: linear-gradient(135deg, #ffffff 0%, #fae2d6 50%, #deb085 100%);
      border: 1.5px solid rgba(212, 155, 80, 0.55);
      color: #3b141d;
      font-family: var(--font-sans);
      font-size: 13.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
      cursor: pointer;
      box-shadow: 0 8px 24px rgba(184, 107, 88, 0.15);
      transition: all 0.25s ease;

      &:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 12px 30px rgba(184, 107, 88, 0.22);
      }

      &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
    }

    .blessing-toast {
      font-family: var(--font-caveat);
      font-size: 18px;
      color: #691d2d;
      font-weight: 700;
    }

    .blessings-wall-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 18px;
      width: 100%;
    }

    .blessing-bubble {
      padding: 20px 20px 16px;
      border-radius: 18px;
      background: #ffffff;
      border: 1.5px solid rgba(212, 155, 80, 0.32);
      box-shadow: 0 10px 24px rgba(184, 107, 88, 0.1);
      display: flex;
      flex-direction: column;
      gap: 8px;
      text-align: left;
      content-visibility: auto;
      contain-intrinsic-size: auto 150px;
    }

    .bubble-header {
      display: flex;
      align-items: center;
      gap: 8px;

      .bubble-reaction {
        font-size: 18px;
      }

      .bubble-author {
        font-family: var(--font-royal);
        font-size: 14px;
        font-weight: 700;
        color: #2b0e16;
      }

      .bubble-date {
        font-family: var(--font-sans);
        font-size: 11px;
        color: #7d3343;
        margin-left: auto;
      }
    }

    .bubble-msg {
      font-family: var(--font-caveat);
      font-size: 18px;
      color: #3d141e;
      line-height: 1.4;
      flex: 1;
    }

    .forward-wa-btn {
      background: none;
      border: none;
      color: #0e4f32;
      font-family: var(--font-sans);
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      padding: 0;
      text-align: left;
      margin-top: 4px;
      transition: color 0.2s ease;

      &:hover {
        color: #18734c;
        text-decoration: underline;
      }
    }

    /* Section 8.5: Scroll-Driven "OUR PROMISE" Split Choreography */
    .our-promise-runway {
      position: relative;
      width: 100%;
      max-width: 1080px;
      height: 235vh;
      min-height: 1550px;
      max-height: 2450px;
      margin-top: -8px;
      margin-bottom: -16px;
    }

    .promise-sticky-stage {
      position: sticky;
      top: 0;
      width: 100%;
      height: 100vh;
      height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      pointer-events: none;
    }

    .promise-circle-backdrop {
      position: absolute;
      width: clamp(220px, 34vw, 350px);
      height: clamp(220px, 34vw, 350px);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle, rgba(181, 116, 36, 0.14) 0%, rgba(181, 116, 36, 0.04) 55%, transparent 74%);
      opacity: 0;
      transform: translate3d(0, 0, 0) scale(0.84);
      will-change: transform, opacity;
      pointer-events: none;

      &.hover-bloom {
        opacity: 0.24 !important;
        transform: translate3d(0, 0, 0) scale(1.06) !important;
        transition: opacity 0.35s ease, transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
      }

      .promise-halo-crest {
        width: 72%;
        height: 72%;
        object-fit: contain;
        opacity: 0.48;
        filter: sepia(0.15);
      }
    }

    .promise-composition-frame {
      position: relative;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .promise-words-row {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.34em;
      font-family: var(--font-serif);
      font-size: clamp(46px, 6vw, 76px);
      font-weight: 500;
      letter-spacing: 0.09em;
      line-height: 1;
      color: #260a12;
      text-transform: uppercase;
      pointer-events: none;
      will-change: transform, opacity;

      .promise-split-word {
        display: inline-block;
        white-space: nowrap;
        will-change: transform, opacity;
      }
    }

    .promise-center-column {
      position: relative;
      width: clamp(280px, 32vw, 400px);
      display: flex;
      flex-direction: column;
      align-items: stretch;
      z-index: 2;
      pointer-events: auto;
    }

    .promise-pillar-row {
      width: 100%;
      display: block;
      background: transparent;
      border: none;
      border-bottom: 1px solid rgba(145, 92, 42, 0.36);
      padding: 20px 18px;
      text-align: center;
      text-decoration: none;
      cursor: pointer;
      opacity: 0;
      transform: translate3d(0, 74px, 0);
      will-change: transform, opacity;
      transition: background-color 0.28s ease;

      &.has-top-rule {
        border-top: 1px solid rgba(145, 92, 42, 0.36);
      }

      .pillar-label {
        display: inline-block;
        font-family: var(--font-serif);
        font-size: clamp(26px, 3.2vw, 42px);
        font-weight: 500;
        letter-spacing: 0.1em;
        line-height: 1.18;
        color: #260a12;
        text-transform: uppercase;
        white-space: nowrap;
        transition: color 0.25s ease, letter-spacing 0.28s ease, transform 0.25s ease;
      }

      &:hover {
        background-color: rgba(223, 178, 93, 0.08);
      }

      &:hover .pillar-label {
        color: #8c4e14;
        letter-spacing: 0.14em;
      }
    }

    .promise-cta-wrap {
      position: absolute;
      top: calc(100% + 30px);
      left: 0;
      right: 0;
      display: flex;
      justify-content: center;
      opacity: 0;
      transform: translate3d(0, 28px, 0);
      will-change: transform, opacity;
      pointer-events: auto;
      z-index: 3;
    }

    .promise-pill-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 13px 32px;
      border-radius: 999px;
      background: rgba(255, 250, 243, 0.78);
      border: 1.25px solid rgba(58, 22, 30, 0.44);
      color: #260a12;
      font-family: var(--font-sans);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      white-space: nowrap;
      box-shadow: 0 8px 22px rgba(43, 14, 22, 0.08);
      cursor: pointer;
      transition: transform 0.25s ease, background-color 0.25s ease, border-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;

      &:hover {
        transform: translateY(-2px);
        background: #2b0e16;
        border-color: #2b0e16;
        color: #fbf3e6;
        box-shadow: 0 12px 28px rgba(43, 14, 22, 0.2);
      }
    }

    @media (max-width: 720px) {
      .our-promise-runway {
        width: calc(100% + 48px);
        margin-left: -24px;
        margin-right: -24px;
        height: 215vh;
        min-height: 1360px;
      }

      .promise-words-row {
        font-size: clamp(26px, 6.8vw, 36px);
        letter-spacing: 0.07em;
      }

      .promise-center-column {
        width: clamp(176px, 47vw, 245px);
      }

      .promise-pillar-row {
        padding: 14px 8px;

        .pillar-label {
          font-size: clamp(17px, 4.4vw, 23px);
          letter-spacing: 0.08em;
        }
      }

      .promise-pill-btn {
        padding: 10px 22px;
        font-size: 10.5px;
        letter-spacing: 0.15em;
        white-space: nowrap;
      }
    }

    /* Section 9: Grand Royal Footer */
    .grand-footer {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 10px;
      margin-top: 20px;
      padding-top: 30px;
      border-top: 1px solid rgba(181, 116, 36, 0.3);
      width: 100%;
      max-width: 600px;
      content-visibility: auto;
      contain-intrinsic-size: auto 240px;
    }

    .footer-crest-symbol {
      width: 68px;
      height: 68px;
      margin-bottom: 4px;

      .mini-crest-img {
        width: 100%;
        height: 100%;
        display: block;
        object-fit: contain;
      }
    }

    .footer-blessing-text {
      font-family: var(--font-caveat);
      font-size: clamp(20px, 4.5vw, 25px);
      color: #6e2a39;
    }

    .footer-signoff-names {
      font-family: var(--font-caveat);
      font-size: clamp(34px, 7vw, 48px);
      font-weight: 700;
      color: #2b0e16;
      letter-spacing: 0.02em;
    }

    .footer-coordinates {
      font-family: var(--font-sans);
      font-size: 11.5px;
      letter-spacing: 0.16em;
      color: #8c4e14;
      font-weight: 600;
      text-transform: uppercase;
      margin-top: 6px;
    }

    .footer-credit {
      font-family: var(--font-sans);
      font-size: 11px;
      color: rgba(84, 33, 45, 0.5);
      letter-spacing: 0.08em;
    }

    /* Modals Backdrop */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(30, 10, 16, 0.75);
      backdrop-filter: blur(16px);
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px 20px;
      animation: modalFadeIn 0.3s ease;
    }

    @keyframes modalFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .modal-dialog {
      position: relative;
      background: radial-gradient(circle at 50% 0%, #ffffff 0%, #fff5f0 100%);
      border: 1.5px solid rgba(212, 155, 80, 0.55);
      border-radius: 26px;
      padding: 34px 30px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 30px 90px rgba(80, 30, 20, 0.35);
      animation: modalPopUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes modalPopUp {
      from { transform: scale(0.92) translateY(20px); opacity: 0; }
      to { transform: scale(1) translateY(0); opacity: 1; }
    }

    .photo-modal-dialog {
      max-width: 520px;
      text-align: center;
    }

    .modal-close-btn {
      position: absolute;
      top: 18px;
      right: 18px;
      background: none;
      border: none;
      color: #6e2333;
      font-size: 28px;
      line-height: 1;
      cursor: pointer;
      transition: color 0.2s ease;

      &:hover {
        color: #2b0e16;
      }
    }

    .modal-title {
      font-family: var(--font-royal);
      font-size: 22px;
      font-weight: 700;
      color: #2b0e16;
      margin-bottom: 4px;
    }

    .modal-sub {
      font-family: var(--font-caveat);
      font-size: 18px;
      color: #6e2333;
      margin-bottom: 20px;
    }

    .modal-preview-frame {
      width: 100%;
      min-height: 240px;
      max-height: 360px;
      border-radius: 16px;
      overflow: hidden;
      background: #fff7f2;
      border: 1.5px solid rgba(212, 155, 80, 0.35);
      margin-bottom: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .modal-img-preview {
      display: block;
      width: auto;
      height: auto;
      max-width: 100%;
      max-height: 360px;
      object-fit: contain;
    }

    .modal-placeholder-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      padding: 20px;

      .modal-cam-svg {
        width: 60px;
        height: 60px;
        stroke: #b57424;
      }

      .modal-box-tip {
        font-family: var(--font-sans);
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #8c4e14;
      }

      .modal-sub-tip {
        font-family: var(--font-sans);
        font-size: 12px;
        color: #54212d;
        max-width: 260px;
      }
    }

    .modal-upload-controls {
      display: flex;
      justify-content: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .custom-file-upload-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 12px 24px;
      border-radius: 30px;
      background: linear-gradient(135deg, #18734c 0%, #0d4a2f 100%);
      color: #ffffff;
      font-family: var(--font-sans);
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: 0 6px 20px rgba(26, 115, 76, 0.3);
      transition: all 0.2s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 28px rgba(26, 115, 76, 0.45);
      }
    }

    .reset-photo-btn {
      padding: 11px 20px;
      border-radius: 30px;
      background: none;
      border: 1.5px solid rgba(212, 155, 80, 0.45);
      color: #54212d;
      font-family: var(--font-sans);
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;

      &:hover {
        background: #fae2d6;
        color: #2b0e16;
      }
    }

    .svg-defs {
      position: absolute;
      width: 0;
      height: 0;
    }

    /* Mobile High-Performance & Responsive Polish */
    @media (max-width: 768px) {
      .chronometer-card,
      .suite-card,
      .photo-frame-card,
      .story-card,
      .audio-toggle-btn,
      .cathedral-arch-dial,
      .guestbook-note-card,
      .itinerary-timeline-card,
      .rsvp-suite-card,
      .venue-suite-card {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        background: rgba(255, 255, 255, 0.96) !important;
      }

      .star-border-beam,
      .border-beam-ring {
        display: none !important;
      }

      .shiny-text {
        animation: none !important;
      }
    }

    @media (max-width: 640px) {
      .chronometer-card {
        padding: 32px 14px 28px;
        border-radius: 32px 32px 22px 22px;
      }

      .dials-grid {
        gap: 4px;
        margin-bottom: 24px;
      }

      .cathedral-arch-dial {
        min-width: 62px;
        max-width: 80px;
        padding: 10px 4px 8px;
        border-radius: 28px 28px 12px 12px;
      }

      .arch-apex-crest {
        font-size: 10px;
      }

      .dial-num {
        font-size: clamp(22px, 6.2vw, 32px);
      }

      .dial-unit-tag {
        font-size: 8px;
        padding: 1px 5px;
        letter-spacing: 0.1em;
      }

      .dial-separator {
        font-size: 10px;
        margin-top: -2px;
      }

      .action-suite-grid {
        gap: 20px;
      }

      .suite-card {
        padding: 28px 18px 24px;
        border-radius: 24px;
      }

      .wax-seal-ornament {
        top: -12px;
        right: 14px;
        transform: scale(0.8);
      }

      .suite-badge {
        font-size: 9.5px;
        padding: 4px 10px;
        letter-spacing: 0.1em;
      }

      .velvet-badge-toggle {
        flex-direction: column;
        gap: 8px;
      }

      .velvet-badge-btn {
        min-width: 100%;
        padding: 10px 14px;
      }

      .sovereign-coins-row {
        gap: 8px;
      }

      .sovereign-coin-btn {
        width: 48px;
        height: 48px;

        .coin-num {
          font-size: 14px;
        }
        .coin-sub {
          font-size: 7.5px;
        }
      }

      .grand-emerald-cta-btn {
        padding: 14px 16px;

        .cta-text {
          font-size: 11.5px;
          letter-spacing: 0.03em;
        }
      }

      .venue-mini-map-preview {
        height: 112px;
      }
    }
  `]
})
export class DetailsSectionComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);
  private readonly audioService = inject(CelebrationAudioService);
  private timerId: number | null = null;

  @ViewChild('promiseRunway') private promiseRunwayRef?: ElementRef<HTMLElement>;
  @ViewChild('promiseWordsRow') private promiseWordsRowRef?: ElementRef<HTMLElement>;
  @ViewChild('promiseOurWord') private promiseOurWordRef?: ElementRef<HTMLElement>;
  @ViewChild('promiseCenterCol') private promiseCenterColRef?: ElementRef<HTMLElement>;
  @ViewChild('promiseRow1') private promiseRow1Ref?: ElementRef<HTMLElement>;
  @ViewChild('promiseRow2') private promiseRow2Ref?: ElementRef<HTMLElement>;
  @ViewChild('venuesGridRef') private venuesGridRef?: ElementRef<HTMLElement>;
  @ViewChild('receptionCardRef') private receptionCardRef?: ElementRef<HTMLElement>;

  private promiseObserver: IntersectionObserver | null = null;
  private revealObserver: IntersectionObserver | null = null;
  private promiseRafId: number | null = null;
  private promiseInView = false;
  private promiseScrollUnlisten: (() => void) | null = null;
  private promiseResizeUnlisten: (() => void) | null = null;
  private cachedOurLeftShift = -210;
  private cachedColRightShift = 100;
  private currentProgress = 0;
  private targetProgress = 0;
  private currentEntryReveal = 0;
  private targetEntryReveal = 0;

  readonly hoveredPillar = signal<number | null>(null);

  readonly mapsUrl = signal<string>(INVITE_CONFIG.mapsUrl || 'https://maps.google.com/?q=St+Pauls+Auditorium+Puthoor+Kottarakkara');
  readonly receptionMapsUrl = signal<string>(INVITE_CONFIG.receptionMapsUrl || 'https://maps.app.goo.gl/BhGnrygvAvL6khhC9');

  // Scroll-reveal animation states for venues & reception showcase
  readonly venuesVisible = signal<boolean>(false);
  readonly receptionVisible = signal<boolean>(false);

  // Live countdown state (supports toggling between Wedding Apr 4 & Reception Apr 7)
  readonly activeCountdownEvent = signal<'wedding' | 'reception'>('wedding');
  readonly isCountdownSwitching = signal<boolean>(false);
  private readonly diffMs = signal<number>(0);
  readonly days = computed(() => Math.max(0, Math.floor(this.diffMs() / (1000 * 60 * 60 * 24))));
  readonly hours = computed(() => Math.max(0, Math.floor((this.diffMs() / (1000 * 60 * 60)) % 24)));
  readonly minutes = computed(() => Math.max(0, Math.floor((this.diffMs() / (1000 * 60)) % 60)));
  readonly seconds = computed(() => Math.max(0, Math.floor((this.diffMs() / 1000) % 60)));

  // Address copied state
  readonly addressCopied = signal<boolean>(false);
  readonly receptionAddressCopied = signal<boolean>(false);

  // Audio melody state (shared singleton across Home and /photos)
  readonly isAudioPlaying = this.audioService.isPlaying;
  readonly isAudioMuted = this.audioService.isMuted;

  // Photo gallery state
  readonly photos = signal<PhotoItem[]>([
    {
      id: 1,
      title: 'The Groom & Bride',
      subtitle: 'Ajith & Ammu • Eternal Promise',
      placeholderTag: 'Portrait Frame 01',
      src: 'assets/images/gallery/main-groom-bride.webp',
      objectPosition: 'center 18%',
      aspect: 'portrait'
    },
    { id: 2, title: 'Where Destiny Began', subtitle: 'The first smile that changed everything', placeholderTag: 'Story Frame 02', aspect: 'landscape' },
    { id: 3, title: 'Golden Sunsets', subtitle: 'Quiet moments lost in time', placeholderTag: 'Memory Frame 03', aspect: 'square' },
    {
      id: 4,
      title: 'The Proposal',
      subtitle: 'Under the starlight canopy',
      placeholderTag: 'Romance Frame 04',
      src: 'assets/images/gallery/main-proposal.webp',
      objectPosition: 'center 28%',
      aspect: 'landscape'
    },
    {
      id: 5,
      title: 'Laughter & Little Things',
      subtitle: 'A thousand reasons to smile',
      placeholderTag: 'Candid Frame 05',
      src: 'assets/images/gallery/main-laughter.webp',
      objectPosition: 'center 42%',
      aspect: 'square'
    },
    { id: 6, title: 'Walking Into Forever', subtitle: 'The beginning of our greatest adventure', placeholderTag: 'Celebration Frame 06', aspect: 'portrait' }
  ]);
  readonly selectedPhoto = signal<PhotoItem | null>(null);
  readonly hoveredPhotoId = signal<number | null>(null);

  ngOnInit(): void {
    this.updateCountdown();
    if (typeof window !== 'undefined') {
      this.timerId = window.setInterval(() => this.updateCountdown(), 1000);
    }
  }

  ngAfterViewInit(): void {
    if (typeof window !== 'undefined') {
      this.setupPromiseSplitChoreography();
      this.setupReceptionScrollReveals();
    }
  }

  ngOnDestroy(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
    }
    if (this.promiseObserver) {
      this.promiseObserver.disconnect();
      this.promiseObserver = null;
    }
    if (this.revealObserver) {
      this.revealObserver.disconnect();
      this.revealObserver = null;
    }
    if (this.promiseRafId !== null) {
      cancelAnimationFrame(this.promiseRafId);
      this.promiseRafId = null;
    }
    if (this.promiseScrollUnlisten) {
      this.promiseScrollUnlisten();
      this.promiseScrollUnlisten = null;
    }
    if (this.promiseResizeUnlisten) {
      this.promiseResizeUnlisten();
      this.promiseResizeUnlisten = null;
    }
  }

  scrollToFunctions(): void {
    if (typeof document === 'undefined') return;
    const el = document.getElementById('ceremony-functions');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  private setupPromiseSplitChoreography(): void {
    const runway = this.promiseRunwayRef?.nativeElement;
    if (!runway) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.measureSplitOffsets();

    if (prefersReduced) {
      this.applyPromiseTransforms(1, 1);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      const updateTargets = () => {
        const rect = runway.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const travel = Math.max(1, runway.offsetHeight - vh);

        // Reveal as headline scrolls up into screen center
        const rawEntry = rect.top <= 0 ? 1 : Math.max(0, Math.min(1, 1 - rect.top / (vh * 0.58)));
        const rawP = rect.top >= 0 ? 0 : Math.max(0, Math.min(1, -rect.top / travel));

        this.targetEntryReveal = rawEntry;
        this.targetProgress = rawP;
      };

      const renderFrame = () => {
        this.promiseRafId = null;
        updateTargets();

        const diffP = this.targetProgress - this.currentProgress;
        const diffE = this.targetEntryReveal - this.currentEntryReveal;

        this.currentProgress = Math.abs(diffP) < 0.0005 ? this.targetProgress : this.currentProgress + diffP * 0.24;
        this.currentEntryReveal = Math.abs(diffE) < 0.0005 ? this.targetEntryReveal : this.currentEntryReveal + diffE * 0.24;

        this.applyPromiseTransforms(this.currentProgress, this.currentEntryReveal);

        if (
          this.promiseInView &&
          (Math.abs(this.targetProgress - this.currentProgress) > 0.0005 ||
            Math.abs(this.targetEntryReveal - this.currentEntryReveal) > 0.0005)
        ) {
          this.promiseRafId = requestAnimationFrame(renderFrame);
        }
      };

      const scheduleTick = () => {
        if (this.promiseRafId === null) {
          this.promiseRafId = requestAnimationFrame(renderFrame);
        }
      };

      const onScroll = () => {
        if (this.promiseInView) {
          scheduleTick();
        }
      };

      const onResize = () => {
        this.measureSplitOffsets();
        scheduleTick();
      };

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      this.promiseScrollUnlisten = () => window.removeEventListener('scroll', onScroll);
      this.promiseResizeUnlisten = () => window.removeEventListener('resize', onResize);

      if (typeof IntersectionObserver !== 'undefined') {
        this.promiseObserver = new IntersectionObserver(
          (entries) => {
            const isIntersecting = entries.some((e) => e.isIntersecting);
            this.promiseInView = isIntersecting;
            if (isIntersecting) {
              scheduleTick();
            }
          },
          { rootMargin: '220px 0px 220px 0px' }
        );
        this.promiseObserver.observe(runway);
      } else {
        this.promiseInView = true;
        scheduleTick();
      }

      // Re-measure once web fonts finish loading so Cinzel widths are exact
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          this.measureSplitOffsets();
          scheduleTick();
        }).catch(() => {});
      }

      // Initialize current scroll position cleanly
      updateTargets();
      this.currentProgress = this.targetProgress;
      this.currentEntryReveal = this.targetEntryReveal;
      this.applyPromiseTransforms(this.currentProgress, this.currentEntryReveal);
    });
  }

  private measureSplitOffsets(): void {
    const ourEl = this.promiseOurWordRef?.nativeElement;
    const centerEl = this.promiseCenterColRef?.nativeElement;
    const runwayEl = this.promiseRunwayRef?.nativeElement;
    if (!ourEl || !centerEl || typeof window === 'undefined') return;

    const wOur = ourEl.offsetWidth || 130;
    const colW = centerEl.offsetWidth || 320;
    const stageW = Math.min(runwayEl?.offsetWidth || window.innerWidth, window.innerWidth || 1200);

    const maxSafeGap = Math.max(14, stageW - colW - wOur - 28);
    const desiredGap = stageW < 720 ? Math.min(20, maxSafeGap) : Math.min(54, maxSafeGap);

    // Center the final composed pair ([OUR] + [Functions / Photos]) cleanly on screen
    const totalComposedW = wOur + desiredGap + colW;
    this.cachedOurLeftShift = -(totalComposedW / 2) + wOur / 2;
    this.cachedColRightShift = -(totalComposedW / 2) + wOur + desiredGap + colW / 2;
  }

  private applyPromiseTransforms(p: number, entryReveal: number): void {
    const wordsRow = this.promiseWordsRowRef?.nativeElement;
    const ourEl = this.promiseOurWordRef?.nativeElement;
    const centerCol = this.promiseCenterColRef?.nativeElement;
    const row1 = this.promiseRow1Ref?.nativeElement;
    const row2 = this.promiseRow2Ref?.nativeElement;

    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const smoothstep = (v: number) => {
      const t = clamp01(v);
      return t * t * (3 - 2 * t);
    };
    const easeOutCubic = (v: number) => {
      const t = clamp01(v);
      return 1 - Math.pow(1 - t, 3);
    };

    const entryT = easeOutCubic(entryReveal);
    // Stage 2: once "OUR" reaches center, it glides smoothly to the LEFT at full opacity
    const moveLeftT = smoothstep((p - 0.08) / 0.36);

    if (wordsRow) {
      wordsRow.style.opacity = entryT.toFixed(3);
      wordsRow.style.transform = `translate3d(0, ${((1 - entryT) * 26).toFixed(1)}px, 0)`;
    }

    if (ourEl) {
      ourEl.style.transform = `translate3d(${(this.cachedOurLeftShift * moveLeftT).toFixed(1)}px, 0, 0)`;
      ourEl.style.opacity = '1';
    }

    if (centerCol) {
      centerCol.style.transform = `translate3d(${this.cachedColRightShift.toFixed(1)}px, 0, 0)`;
    }

    const r1 = easeOutCubic((p - 0.24) / 0.26);
    const r2 = easeOutCubic((p - 0.36) / 0.26);

    if (row1) {
      row1.style.opacity = r1.toFixed(3);
      row1.style.transform = `translate3d(0, ${((1 - r1) * 72).toFixed(1)}px, 0)`;
    }
    if (row2) {
      row2.style.opacity = r2.toFixed(3);
      row2.style.transform = `translate3d(0, ${((1 - r2) * 86).toFixed(1)}px, 0)`;
    }
  }

  private setupReceptionScrollReveals(): void {
    const venuesEl = this.venuesGridRef?.nativeElement;
    const receptionEl = this.receptionCardRef?.nativeElement;

    if (typeof IntersectionObserver === 'undefined') {
      this.venuesVisible.set(true);
      this.receptionVisible.set(true);
      return;
    }

    this.ngZone.runOutsideAngular(() => {
      this.revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            if (entry.target === venuesEl && !this.venuesVisible()) {
              this.ngZone.run(() => this.venuesVisible.set(true));
              this.revealObserver?.unobserve(entry.target);
            } else if (entry.target === receptionEl && !this.receptionVisible()) {
              this.ngZone.run(() => this.receptionVisible.set(true));
              this.revealObserver?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.08, rootMargin: '60px 0px 60px 0px' }
      );

      if (venuesEl) this.revealObserver.observe(venuesEl);
      if (receptionEl) this.revealObserver.observe(receptionEl);
    });
  }

  pad(num: number): string {
    return num.toString().padStart(2, '0');
  }

  selectCountdownEvent(evt: 'wedding' | 'reception'): void {
    if (this.activeCountdownEvent() === evt) return;
    this.isCountdownSwitching.set(true);
    this.activeCountdownEvent.set(evt);
    this.updateCountdown();
    setTimeout(() => this.isCountdownSwitching.set(false), 260);
  }

  private updateCountdown(): void {
    const iso = this.activeCountdownEvent() === 'wedding'
      ? INVITE_CONFIG.weddingDateISO
      : INVITE_CONFIG.receptionDateISO;
    const target = new Date(iso).getTime();
    const now = Date.now();
    this.diffMs.set(Math.max(0, target - now));
  }

  // ReactBits 3D Tilt + Cursor-Tracking Spotlight Position
  onCardTilt(event: MouseEvent, cardEl: HTMLElement): void {
    if (!cardEl) return;
    const rect = cardEl.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Set custom properties for ReactBits spotlight layer
    cardEl.style.setProperty('--mouse-x', `${x.toFixed(1)}px`);
    cardEl.style.setProperty('--mouse-y', `${y.toFixed(1)}px`);

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -6.5;
    const rotateY = ((x - centerX) / centerX) * 6.5;
    cardEl.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.018, 1.018, 1.018)`;
  }

  onCardLeave(cardEl: HTMLElement): void {
    if (!cardEl) return;
    cardEl.style.transform = '';
  }

  // ReactBits Crest Interactive 3D Perspective Tilt
  onCrestMouseMove(event: MouseEvent, crestEl: HTMLElement): void {
    if (!crestEl) return;
    const rect = crestEl.getBoundingClientRect();
    const x = event.clientX - rect.left - (rect.width / 2);
    const y = event.clientY - rect.top - (rect.height / 2);
    const rotateX = (y / (rect.height / 2)) * -10;
    const rotateY = (x / (rect.width / 2)) * 10;
    crestEl.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.06)`;
  }

  onCrestMouseLeave(crestEl: HTMLElement): void {
    if (!crestEl) return;
    crestEl.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
  }

  // ReactBits Individual Chronometer Dial Spotlight & Lift
  onDialTilt(event: MouseEvent, dialEl: HTMLElement): void {
    if (!dialEl) return;
    const rect = dialEl.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    dialEl.style.setProperty('--mouse-x', `${x.toFixed(1)}px`);
    dialEl.style.setProperty('--mouse-y', `${y.toFixed(1)}px`);
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;
    dialEl.style.transform = `perspective(600px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
  }

  onDialLeave(dialEl: HTMLElement): void {
    if (!dialEl) return;
    dialEl.style.transform = '';
  }

  // ReactBits Magnetic CTA Button Attraction
  onBtnMouseMove(event: MouseEvent, btnEl: HTMLElement): void {
    if (!btnEl) return;
    const rect = btnEl.getBoundingClientRect();
    const x = event.clientX - rect.left - (rect.width / 2);
    const y = event.clientY - rect.top - (rect.height / 2);
    btnEl.style.transform = `translate3d(${(x * 0.22).toFixed(1)}px, ${(y * 0.22).toFixed(1)}px, 0) scale(1.03)`;
  }

  onBtnMouseLeave(btnEl: HTMLElement): void {
    if (!btnEl) return;
    btnEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
  }

  // ReactBits Click Spark Effect (Micro Gold Sparkles)
  @HostListener('click', ['$event'])
  onClickSpark(event: MouseEvent): void {
    if (typeof window === 'undefined') return;
    const sparkCount = 8;
    for (let i = 0; i < sparkCount; i++) {
      const spark = document.createElement('div');
      spark.className = 'click-spark-particle';
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.5;
      const velocity = 24 + Math.random() * 32;
      const destX = Math.cos(angle) * velocity;
      const destY = Math.sin(angle) * velocity;
      spark.style.left = `${event.clientX}px`;
      spark.style.top = `${event.clientY}px`;
      spark.style.setProperty('--dx', `${destX.toFixed(1)}px`);
      spark.style.setProperty('--dy', `${destY.toFixed(1)}px`);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 600);
    }
  }

  // Copy Venue Address
  copyAddress(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('St. Paul\'s Auditorium, Puthoor, Kottarakkara, Kollam, Kerala');
      this.addressCopied.set(true);
      setTimeout(() => this.addressCopied.set(false), 3000);
    }
  }

  // Copy Reception Venue Address (Groom's Residence)
  copyReceptionAddress(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText('Kottivattath Meethal, Kathiyode-Nadukil Road, Omassery, Kozhikode, Kerala');
      this.receptionAddressCopied.set(true);
      setTimeout(() => this.receptionAddressCopied.set(false), 3000);
    }
  }

  // Add currently selected countdown event to Calendar
  addToCalendar(): void {
    if (this.activeCountdownEvent() === 'reception') {
      this.addReceptionToCalendar();
      return;
    }
    const title = encodeURIComponent('Wedding: Ajith & Ammu');
    const details = encodeURIComponent('Auspicious Wedding Muhurtham of Ajith and Ammu followed by traditional Kerala Sadhya feast.');
    const location = encodeURIComponent('St. Paul\'s Auditorium, Puthoor, Kottarakkara, Kerala');
    const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20270404T044500Z/20270404T093000Z&details=${details}&location=${location}`;
    if (typeof window !== 'undefined') {
      window.open(googleCalUrl, '_blank', 'noopener,noreferrer');
    }
  }

  // Add Wedding Reception (April 7, 2027) to Calendar
  addReceptionToCalendar(): void {
    const title = encodeURIComponent('Wedding Reception: Ajith & Ammu');
    const details = encodeURIComponent('Wedding Reception of Ajith & Ammu at the Groom\'s Residence — Kottivattath Meethal, Kathiyode-Nadukil Road, Omassery, Kozhikode.');
    const location = encodeURIComponent('Kottivattath Meethal, Kathiyode-Nadukil Road, Omassery, Kozhikode, Kerala');
    const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20270407/20270408&details=${details}&location=${location}`;
    if (typeof window !== 'undefined') {
      window.open(googleCalUrl, '_blank', 'noopener,noreferrer');
    }
  }

  // Celebration Melody Player: Mastered HTML5 Audio primary + Web Audio Synthesizer automatic fallback
  toggleAudio(): void {
    this.audioService.toggleMute();
  }

  // Photo Lightbox modal & File upload
  openPhotoModal(photo: PhotoItem): void {
    this.selectedPhoto.set(photo);
  }

  closePhotoModal(): void {
    this.selectedPhoto.set(null);
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const current = this.selectedPhoto();
        if (current) {
          current.customImgUrl = result;
          this.photos.update(list => list.map(p => p.id === current.id ? { ...p, customImgUrl: result } : p));
        }
      };
      reader.readAsDataURL(input.files[0]);
    }
  }

  resetCustomPhoto(): void {
    const current = this.selectedPhoto();
    if (current) {
      current.customImgUrl = undefined;
      this.photos.update(list => list.map(p => p.id === current.id ? { ...p, customImgUrl: undefined } : p));
    }
  }
}
