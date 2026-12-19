const KEYWORDS =
  /^(import|from|export|const|let|var|function|return|if|else|await|async|new|class|extends|implements|this|true|false|null|undefined|type|interface|of|in|for|private|public|protected|readonly|static)$/;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Tiny, dependency-free highlighter for TS, HTML, CSS and shell snippets. Output is escaped HTML. */
export function highlight(code: string, lang: string): string {
  if (lang === 'bash')
    return code
      .split('\n')
      .map((l) => `<span class="tk-k">$</span> ${esc(l)}`)
      .join('\n');
  if (lang === 'html') return highlightHtml(code);
  const re =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`])*`|'(?:\\.|[^'\n])*'|"(?:\\.|[^"\n])*")|(--[\w-]+|#[0-9a-fA-F]{3,8}\b)|(\b\d+(?:\.\d+)?(?:px|ms|%)?\b)|(@?[A-Za-z_$][\w$]*)|([\s\S])/g;
  let out = '';
  for (const m of code.matchAll(re)) {
    const [t, comment, str, cssVar, num, word] = m;
    if (comment) out += `<span class="tk-c">${esc(t)}</span>`;
    else if (str) out += `<span class="tk-s">${esc(t)}</span>`;
    else if (cssVar) out += `<span class="tk-v">${esc(t)}</span>`;
    else if (num) out += `<span class="tk-n">${esc(t)}</span>`;
    else if (word) {
      if (KEYWORDS.test(word)) out += `<span class="tk-k">${t}</span>`;
      else if (word.startsWith('@') || /^[A-Z]/.test(word))
        out += `<span class="tk-t">${esc(t)}</span>`;
      else if (code[(m.index ?? 0) + t.length] === '(') out += `<span class="tk-f">${t}</span>`;
      else out += esc(t);
    } else out += esc(t);
  }
  return out;
}

function highlightHtml(code: string): string {
  // One pass over the raw text, so inserted markup is never matched again.
  const re =
    /(<!--[\s\S]*?-->)|(<\/?)([\w-]+)|([\w\-:[\]().*#@]+)(=)("[^"]*")|(\{\{[\s\S]*?\}\})|([\s\S])/g;
  let out = '';
  for (const m of code.matchAll(re)) {
    const [t, comment, open, tag, attr, , value, interp] = m;
    if (comment) out += `<span class="tk-c">${esc(t)}</span>`;
    else if (open) out += `${esc(open)}<span class="tk-t">${tag}</span>`;
    else if (attr)
      out += `<span class="tk-f">${esc(attr)}</span>=<span class="tk-s">${esc(value)}</span>`;
    else if (interp) out += `<span class="tk-v">${esc(t)}</span>`;
    else out += esc(t);
  }
  return out;
}
