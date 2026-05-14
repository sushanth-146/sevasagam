import { Platform } from 'react-native';

const getFileNameFromUri = uri => {
  const normalizedUri = String(uri || '').trim();

  if (!normalizedUri) {
    return 'profile.jpg';
  }

  const fileName = normalizedUri.split('/').pop()?.split('?')[0];
  if (!fileName) {
    return 'profile.jpg';
  }

  if (!fileName.includes('.')) {
    return `${fileName}.jpg`;
  }

  return fileName;
};

const getMimeTypeFromUri = uri => {
  const normalizedUri = String(uri || '').trim().toLowerCase();

  if (normalizedUri.endsWith('.png')) {
    return 'image/png';
  }

  if (normalizedUri.endsWith('.heic')) {
    return 'image/heic';
  }

  if (normalizedUri.endsWith('.webp')) {
    return 'image/webp';
  }

  return 'image/jpeg';
};

export function buildProfilePhotoFile(assetOrUri) {
  const normalizedUri = String(assetOrUri?.uri || assetOrUri || '').trim();
  const normalizedType = String(assetOrUri?.type || '').trim();
  const normalizedFileName = String(assetOrUri?.fileName || assetOrUri?.name || '').trim();
  const resolvedType = normalizedType || getMimeTypeFromUri(normalizedUri);
  let resolvedName = normalizedFileName || getFileNameFromUri(normalizedUri);

  if (!resolvedName.includes('.')) {
    if (resolvedType === 'image/png') {
      resolvedName = `${resolvedName}.png`;
    } else if (resolvedType === 'image/webp') {
      resolvedName = `${resolvedName}.webp`;
    } else if (resolvedType === 'image/heic') {
      resolvedName = `${resolvedName}.heic`;
    } else {
      resolvedName = `${resolvedName}.jpg`;
    }
  }

  return {
    uri: Platform.OS === 'ios' && !normalizedUri.startsWith('file://')
      ? `file://${normalizedUri}`
      : normalizedUri,
    name: resolvedName,
    type: resolvedType,
  };
}
