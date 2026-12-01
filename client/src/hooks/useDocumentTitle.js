import { useEffect } from 'react';

export default function useDocumentTitle(title) {
  useEffect(() => { document.title = title ? `${title} | H&H` : 'H&H Store'; }, [title]);
}
