import { Component, computed, input, signal } from '@angular/core';
import { highlight } from './highlight';

@Component({
  selector: 'app-code',
  template: `
    <div class="code" [attr.data-lang]="lang()">
      @if (title()) {
        <div class="code-title">{{ title() }}</div>
      }
      <button class="copy" type="button" (click)="copy()" [class.done]="copied()">
        {{ copied() ? '✓ Copied' : 'Copy' }}
      </button>
      <pre><code [innerHTML]="html()"></code></pre>
    </div>
  `,
  styleUrl: './code-block.css',
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly lang = input<'ts' | 'html' | 'css' | 'bash'>('ts');
  readonly title = input<string>();
  protected readonly copied = signal(false);
  protected readonly html = computed(() => highlight(this.code().trim(), this.lang()));

  protected async copy(): Promise<void> {
    await navigator.clipboard?.writeText(this.code().trim());
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1400);
  }
}
