import { useEffect } from 'react';
import type { ResolvedView } from '../utils/routing';
export function useDocumentMeta(view: ResolvedView, projectId: string | null, currentPath: string): void {
  useEffect(() => { document.title = view + ' | Namuru Iwatani'; }, [view, projectId, currentPath]);
}
