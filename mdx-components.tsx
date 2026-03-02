import type { MDXComponents } from 'mdx/types';
import { Alert, Figure, Fold, Pre, Stat, Term } from '@/components/mdx-components';

// Map built here (server file) from individually exported client components
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    pre: Pre,
    Alert,
    Stat,
    Term,
    Fold,
    Figure,
    ...components,
  };
}
