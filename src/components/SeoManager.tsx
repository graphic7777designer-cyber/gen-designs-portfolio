import { useEffect } from 'react';
import { PAGE_META, type PageId } from '../data/siteData';

interface SeoManagerProps {
  activePage: PageId;
}

export function SeoManager({ activePage }: SeoManagerProps) {
  useEffect(() => {
    const meta = PAGE_META[activePage];
    document.title = meta.title;

    const updateMeta = (selector: string, attribute: string, value: string) => {
      const el = document.querySelector(selector);
      if (el) {
        el.setAttribute(attribute, value);
      }
    };

    updateMeta('meta[name="description"]', 'content', meta.description);
    updateMeta('meta[property="og:title"]', 'content', meta.title);
    updateMeta('meta[property="og:description"]', 'content', meta.description);
    updateMeta('meta[name="twitter:title"]', 'content', meta.title);
    updateMeta('meta[name="twitter:description"]', 'content', meta.description);
  }, [activePage]);

  return null;
}
