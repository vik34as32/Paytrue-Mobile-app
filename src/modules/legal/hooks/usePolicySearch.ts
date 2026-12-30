import { useMemo, useState } from 'react';
import type { PolicySectionData } from '@/modules/legal/types/policy.types';

export const usePolicySearch = (sections: PolicySectionData[]) => {
  const [query, setQuery] = useState('');

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return sections;
    }
    return sections
      .map(section => {
        const titleHit = section.title.toLowerCase().includes(q);
        const content = section.content.filter(paragraph =>
          paragraph.toLowerCase().includes(q),
        );
        if (titleHit || content.length) {
          return {
            ...section,
            content: titleHit ? section.content : content,
          };
        }
        return null;
      })
      .filter((section): section is PolicySectionData => Boolean(section));
  }, [query, sections]);

  return {
    query,
    setQuery,
    filteredSections,
    isEmpty: filteredSections.length === 0,
    hasQuery: query.trim().length > 0,
  };
};
