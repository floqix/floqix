import type { HTMLAttributes } from "react"

// cn() joins class names with spaces, leaving out those that are off (undefined or ''),
// each as React types what an element's className takes. shadcn/ui's CLI wrote this file,
// and the components it adds to src/components/ui/ import cn() from it; our own components
// write their class lists without it (see "Writing an element's classes" in the
// coding-style skill, in .claude/skills/ at the repository's root).
//
// It doesn't merge classes: where two set the same thing, both stay on the element, and
// the stylesheet decides which applies. So never hand it a class meant to replace
// another.
export function cn(...classes: HTMLAttributes<HTMLElement>["className"][]) {
  return classes.filter(Boolean).join(" ")
}
