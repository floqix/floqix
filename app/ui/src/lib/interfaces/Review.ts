import type { ComponentType } from 'react';

// What a design review's main file exports as review (see ReviewPage in
// src/pages/ReviewPage.tsx).
export interface Review {
  title: string;
  intro: string;
  research: { name: string; what: string; url?: string }[];
  Comparison?: ComponentType;
  options: {
    letter: string;
    name: string;
    summary: string;
    Demo: ComponentType;
    pros: string[];
    cons: string[];
    basis?: string;
  }[];
  recommendation: string;
  wide?: boolean;
}
