import { useEffect, useState } from 'react';

import { fetchLocalizedStrings } from '../utils/LanguageRequest';

export const useLocalizedStrings = (languageId, moduleId) => {
  const [localizedStrings, setLocalizedStrings] = useState({});

  useEffect(() => {
    const fetchLanguage = async () => {
      try {
        const strings = await fetchLocalizedStrings(languageId, moduleId);
        if (strings === null) {
          return;
        }
        setLocalizedStrings(strings);
      } catch (error) {
        console.error('Error fetching localized strings:', error);
      }
    };

    fetchLanguage();
  }, [languageId, moduleId]);

  return { localizedStrings };
};
