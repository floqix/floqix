import { readFileSync } from 'node:fs';
import path from 'node:path';

// The page that Claude made in the session whose side panel is shown, as an HTML file: two layouts of
// a shop's page for gift cards, beside each other, or one under the other where that's too narrow. Its
// font is written into it, as a preview doesn't load the files beside its own.
export class GiftCardPage {
  static readonly TITLE = 'Gift card page, two layouts';

  private static readonly FONT = path.join(import.meta.dirname, '..', '..', '..', 'node_modules', '@fontsource-variable', 'geist', 'files', 'geist-latin-wght-normal.woff2');

  static html() {
    return `<!doctype html>
<html lang="en"><head><title>${GiftCardPage.TITLE}</title><style>
@font-face { font-family: Geist; font-weight: 100 900; src: url(data:font/woff2;base64,${readFileSync(GiftCardPage.FONT, 'base64')}) format('woff2'); }
body { margin: 0; padding: 24px 28px 28px; font: 14px/1.5 Geist, sans-serif; background: #f4f1ec; color: #2b2622; }
main { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
h2 { margin: 0 0 10px; font-size: 14px; font-weight: 600; }
section > div { padding: 18px; border-radius: 14px; background: #fff; }
.card { box-sizing: border-box; height: 104px; padding: 12px 16px; border-radius: 10px; background: linear-gradient(135deg, #d9673c, #e9a15b); color: #fff; font-size: 22px; font-weight: 600; }
.small { height: 58px; margin-bottom: 8px; padding: 8px 14px; font-size: 18px; }
p { margin: 14px 0; }
.amounts { display: flex; gap: 8px; }
.amounts span { flex: 1; padding: 6px 0; border: 1px solid #ddd5ca; border-radius: 8px; text-align: center; }
.amounts .on { border-color: #d9673c; background: #fbeee7; }
button { width: 100%; margin-top: 14px; padding: 9px; border: 0; border-radius: 8px; background: #2b2622; color: #fff; font: inherit; font-weight: 600; }
@media (max-width: 500px) { body { padding: 18px 20px; } main { grid-template-columns: 1fr; } }
</style></head><body><main>
<section><h2>A. One card, pick an amount</h2><div><div class="card">Gift card</div><p>For someone who has every mug but one.</p><div class="amounts"><span>$25</span><span class="on">$50</span><span>$100</span></div><button>Add to cart</button></div></section>
<section><h2>B. A card for each amount</h2><div><div class="card small">$25</div><div class="card small">$50</div><div class="card small">$100</div><button>Add to cart</button></div></section>
</main></body></html>
`;
  }
}
