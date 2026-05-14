import AsyncStorage from '@react-native-async-storage/async-storage';

import { LOCALIZED_LANGUAGE_ID_STORAGE_KEY, LOCALIZED_STRING_STORAGE_KEY } from '../constants/localization';
import { buildLocalizedStringMap } from './localizedStrings';

export async function fetchLocalizedStrings(languageId, moduleId) {
  try {
    const storedValues = await AsyncStorage.multiGet([
      LOCALIZED_STRING_STORAGE_KEY,
      LOCALIZED_LANGUAGE_ID_STORAGE_KEY,
    ]);

    const storedStrings = storedValues[0]?.[1];
    const storedLanguageId = storedValues[1]?.[1];

    if (!storedStrings) {
      return null;
    }

    if (languageId && storedLanguageId && Number(languageId) !== Number(storedLanguageId)) {
      return null;
    }

    const parsedStrings = JSON.parse(storedStrings);
    const localizedMap = buildLocalizedStringMap(parsedStrings);

    if (moduleId) {
      const normalizedModuleId = Number(moduleId);
      return localizedMap[normalizedModuleId] ?? null;
    }

    return localizedMap;
  } catch (error) {
    console.error('Failed to fetch localized strings from storage:', error);
    return null;
  }
}
