// The look of a form, the same in every dialog and page, such as New project's, a project's
// page's and Add a container's, so a field never looks one way where you make something
// and another where you change it. Tailwind only finds class names written out in full, so
// keep them whole.
export class FormStyles {
  // A 32px field with 8px corners, no edge until it's wrong, then red, and a 2% near-black
  // fill, with 14px near-black text and a grey placeholder, but no room at its sides, for a
  // field with something at its end, such as the address in Add a container.
  static readonly FIELD_SHAPE =
    'h-8 w-full min-w-0 rounded-md border border-transparent bg-field py-1 text-label text-foreground outline-none placeholder:text-muted-foreground aria-invalid:border-destructive';

  // The field, 12px in at its sides.
  static readonly FIELD = `${FormStyles.FIELD_SHAPE} px-3`;

  // A field's label, above it, 8px away: 13px semibold near-black.
  static readonly LABEL = 'text-control font-semibold text-foreground';

  // A hint under a field, in 12px grey.
  static readonly HINT = 'text-small-relaxed text-muted-foreground';

  // What's wrong with a field, under it in its hint's place, in 12px red.
  static readonly PROBLEM = 'text-small-relaxed text-destructive';
}
