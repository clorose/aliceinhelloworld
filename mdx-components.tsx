import type { MDXComponents } from 'mdx/types';
import { Alert, Fold, Pre, Stat, Term } from '@/components/mdx-components';

// Map built here (server file) from individually exported client components
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    pre: Pre,
    Alert,
    Stat,
    Term,
    Fold,
    ...components,
  };
}
