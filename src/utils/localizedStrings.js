const buildTemplateParamMap = (params = {}) => {
  const map = {};

  Object.entries(params).forEach(([key, value]) => {
    map[key] = value;
    map[String(key).toLowerCase()] = value;
  });

  if (params.isdCode != null && params.ISDCode == null) {
    map.ISDCode = params.isdCode;
  }

  if (params.ISDCode != null && params.isdCode == null) {
    map.isdCode = params.ISDCode;
  }

  if (params.mobileNumber != null && params.MobileNumber == null) {
    map.MobileNumber = params.mobileNumber;
  }

  if (params.MobileNumber != null && params.mobileNumber == null) {
    map.mobileNumber = params.MobileNumber;
  }

  return map;
};

export const interpolateTemplate = (template, params = {}) => {
  const resolvedParams = buildTemplateParamMap(params);
  const resolveValue = key => {
    if (Object.prototype.hasOwnProperty.call(resolvedParams, key)) {
      return `${resolvedParams[key] ?? ''}`;
    }

    const normalizedKey = String(key).toLowerCase();
    if (Object.prototype.hasOwnProperty.call(resolvedParams, normalizedKey)) {
      return `${resolvedParams[normalizedKey] ?? ''}`;
    }

    return '';
  };

  return String(template)
    .replace(/\{(\w+)\}/g, (_, key) => resolveValue(key))
    .replace(/<<\s*(\w+)\s*>>/g, (_, key) => resolveValue(key));
};

export function buildLocalizedStringMap(items = []) {
  const accumulator = {};

  const iterate = (list, parentModuleId = 0) => {
    if (!Array.isArray(list)) {
      return;
    }

    list.forEach(entry => {
      if (!entry || typeof entry !== 'object') {
        return;
      }

      const moduleId = parentModuleId || Number(entry?.ModuleID ?? entry?.moduleId);
      const nestedStrings = entry?.Strings ?? entry?.strings ?? entry?.items;

      if (Array.isArray(nestedStrings) && nestedStrings.length) {
        iterate(nestedStrings, moduleId);
        return;
      }

      const stringId = Number(entry?.StringID ?? entry?.stringId);
      const stringValue = entry?.StringValue ?? entry?.stringValue ?? '';

      if (!moduleId || !stringId) {
        return;
      }

      if (!accumulator[moduleId]) {
        accumulator[moduleId] = {};
      }

      accumulator[moduleId][stringId] = String(stringValue);
    });
  };

  iterate(items);
  return accumulator;
}
