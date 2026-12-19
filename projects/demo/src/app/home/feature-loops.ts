import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Reveal } from '../shared/reveal';

/** Three small looping illustrations of what the tour does for you. */
@Component({
  selector: 'app-feature-loops',
  imports: [Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './feature-loops.css',
  template: `
    <div class="loops">
      <article appReveal class="loop">
        <div class="stage flip" aria-hidden="true">
          <div class="target">
            <div class="pop"><strong></strong><em></em><em></em></div>
          </div>
          <div class="edge"></div>
        </div>
        <h3>Never off screen</h3>
        <p>Runs out of room? The popover flips to the other side and slides along the edge.</p>
      </article>

      <article appReveal class="loop">
        <div class="stage sheet" aria-hidden="true">
          <div class="phone">
            <div class="row"></div>
            <div class="row hl"></div>
            <div class="row"></div>
            <div class="row"></div>
            <div class="sheet-pop"><i></i><strong></strong><em></em><b></b></div>
          </div>
        </div>
        <h3>A bottom sheet on phones</h3>
        <p>
          On small screens steps dock to the bottom, and the target scrolls into view above them.
        </p>
      </article>

      <article appReveal class="loop">
        <div class="stage click" aria-hidden="true">
          <div class="pop">
            <span class="wait"><i></i><i></i><i></i></span>
            <span class="done">✓</span>
            <strong></strong><em></em>
          </div>
          <div class="btn-t">Save</div>
          <svg class="cursor" viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L10 19z" /></svg>
        </div>
        <h3>Steps users actually do</h3>
        <p>Wait for a click, a key or a valid form, then move on by itself.</p>
      </article>
    </div>
  `,
})
export class FeatureLoops {}
