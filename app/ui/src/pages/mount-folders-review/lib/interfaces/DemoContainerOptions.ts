// How an option's demo starts its container (see DemoContainer): only once you ask for it with a
// button (startsOnRequest), or set up already, for an option that asks for folders after that
// (isSetUp).
export interface DemoContainerOptions {
  startsOnRequest?: boolean;
  isSetUp?: boolean;
}
