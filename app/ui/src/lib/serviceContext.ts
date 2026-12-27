import { createContext } from 'react';

// The React context that hands a service down from renderer.tsx, which makes it as the page
// loads and provides it, to every part of the page, such as AccountUsage.Context. Outside
// renderer.tsx's provider there's no service, so the context holds nothing there
// (undefined), and the service's hook throws when it finds nothing.
export class ServiceContext {
  // A context for one service, of the class T.
  static create<T>() {
    const outside: { service?: T } = {};
    return createContext(outside.service);
  }
}
