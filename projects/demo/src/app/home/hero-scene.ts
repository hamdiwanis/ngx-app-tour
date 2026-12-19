import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Looping illustration of a tour: a spotlight walks across a tiny app, the
 * popover follows it, and on the second step a cursor clicks to advance.
 * Pure CSS; one 10 s timeline shared by every part.
 */
@Component({
  selector: 'app-hero-scene',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './hero-scene.css',
  host: { 'aria-hidden': 'true' },
  template: `
    <div class="win">
      <div class="titlebar"><i></i><i></i><i></i></div>
      <div class="side">
        <b class="logo"></b>
        <span class="on"></span><span></span><span></span><span></span>
      </div>
      <div class="search"><em></em></div>
      <div class="cta">New</div>
      @for (s of stats; track $index) {
        <div class="stat" [style.left.%]="s"><em></em><strong></strong></div>
      }
      <div class="chart">
        @for (h of bars; track $index) {
          <span [style.height.%]="h" [style.--i]="$index"></span>
        }
      </div>

      <div class="spot"></div>
      <div class="pop">
        <div class="pop-bar"></div>
        <div class="pop-body">
          <strong></strong>
          <em></em>
          <em class="short"></em>
        </div>
        <div class="pop-foot">
          <span class="dots">
            @for (d of [0, 1, 2, 3]; track d) {
              <i [style.--i]="d"></i>
            }
          </span>
          <b></b>
        </div>
      </div>
      <div class="cursor">
        <svg viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L10 19z" /></svg>
      </div>
    </div>
  `,
})
export class HeroScene {
  protected readonly stats = [25, 49.4, 73.8];
  protected readonly bars = [38, 52, 44, 66, 58, 74, 62, 88, 70, 92];
}
