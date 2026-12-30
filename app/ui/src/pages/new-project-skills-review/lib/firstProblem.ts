// Where the keyboard goes once Create project, Save or Continue has found something wrong.
export class FirstProblem {
  // Focuses the first field in form that's wrong, once it's drawn so.
  static focusIn(form: HTMLElement) {
    requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }
}
