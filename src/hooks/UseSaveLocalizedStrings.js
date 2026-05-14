import { useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAppLanguage } from '../context/AppLanguageContext';
import { LOCALIZED_LANGUAGE_ID_STORAGE_KEY, LOCALIZED_STRING_STORAGE_KEY } from '../constants/localization';
import { fetchLocalizedStrings } from '../config/languageApi';

const getNumericLanguageId = value => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : 0;
};

const normalizeLanguageCode = value => String(value ?? '').toLowerCase();

const resolveLanguageId = (language, options = []) => {
  if (language && typeof language === 'object') {
    const objectId = getNumericLanguageId(language.id ?? language.languageId ?? language.language_id);
    if (objectId) {
      return objectId;
    }
  }

  const primitiveId = getNumericLanguageId(language);
  if (primitiveId) {
    return primitiveId;
  }

  const codeSource = language && typeof language === 'object'
    ? language.code
    : language;
  const normalizedCode = normalizeLanguageCode(codeSource);
  if (!normalizedCode) {
    return 0;
  }

  const match = options.find(item => item.code === normalizedCode);
  if (match) {
    return getNumericLanguageId(match.id);
  }

  return 0;
};

export function useSaveLocalizedText() {
  return useCallback(async languageIdValue => {
    const normalizedId = getNumericLanguageId(languageIdValue);
    if (!normalizedId) {
      return false;
    }

    try {
      const localizedItems = await fetchLocalizedStrings(normalizedId);

      await AsyncStorage.multiSet([
        [LOCALIZED_STRING_STORAGE_KEY, JSON.stringify(localizedItems)],
        [LOCALIZED_LANGUAGE_ID_STORAGE_KEY, String(normalizedId)],
      ]);

      return true;
    } catch (error) {
      console.error('Error storing the language resources:', error);
      return false;
    }
  }, []);
}

export default function useSaveLocalizedStrings() {
  const {
    languageCode,
    languageId,
    languageOptions,
    localizedStringsLoading,
    selectedLanguage,
    setLanguageByCode,
    setLanguageById,
  } = useAppLanguage();

  const saveLocalizedText = useSaveLocalizedText();

  const saveLanguage = useCallback(async language => {
    let resolvedId = 0;

    if (language && typeof language === 'object') {
      if (language.id) {
        resolvedId = Number(language.id);
        await setLanguageById(language.id);
      } else if (language.code) {
        resolvedId = resolveLanguageId(language, languageOptions);
        await setLanguageByCode(language.code);
      } else {
        resolvedId = resolveLanguageId(language, languageOptions);
        if (resolvedId) {
          await setLanguageById(resolvedId);
        }
      }
    } else if (Number.isFinite(Number(language)) && Number(language) > 0) {
      resolvedId = Number(language);
      await setLanguageById(Number(language));
    } else {
      resolvedId = resolveLanguageId(language, languageOptions);
      await setLanguageByCode(language);
    }

    if (resolvedId) {
      await saveLocalizedText(resolvedId);
    }
  }, [languageOptions, saveLocalizedText, setLanguageByCode, setLanguageById]);

  return {
    languageCode,
    languageId,
    languageOptions,
    localizedStringsLoading,
    selectedLanguage,
    saveLanguage,
    saveLocalizedText,
  };
}
