import { PermissionsAndroid, Platform } from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';

const PHOTO_SIZE = 1200;
const PHOTO_OPTIONS = {
  mediaType: 'photo',
  quality: 0.8,
  maxWidth: PHOTO_SIZE,
  maxHeight: PHOTO_SIZE,
  selectionLimit: 1,
  includeBase64: false,
};

async function ensureAndroidCameraPermission() {
  if (Platform.OS !== 'android') return true;

  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.CAMERA,
    {
      title: 'Camera Permission',
      message: 'Allow camera access to take a profile photo.',
      buttonPositive: 'Allow',
      buttonNegative: 'Cancel',
    },
  );

  return granted === PermissionsAndroid.RESULTS.GRANTED;
}

function getPickedImageUri(asset) {
  if (!asset?.uri) return null;
  if (Platform.OS === 'ios' && !asset.uri.startsWith('file://')) {
    return `file://${asset.uri}`;
  }
  return asset.uri;
}

function normalizePickedAsset(asset) {
  const uri = getPickedImageUri(asset);

  if (!uri) {
    return null;
  }

  return {
    uri,
    fileName: asset?.fileName || uri.split('/').pop()?.split('?')[0] || 'profile.jpg',
    type: asset?.type || 'image/jpeg',
    fileSize: asset?.fileSize || 0,
    width: asset?.width || 0,
    height: asset?.height || 0,
  };
}

function ensurePickerResult(result) {
  if (result?.didCancel) {
    return null;
  }

  const asset = result?.assets?.[0];
  return normalizePickedAsset(asset);
}

export async function pickProfilePhoto(source) {
  if (source === 'camera') {
    const granted = await ensureAndroidCameraPermission();
    if (!granted) {
      throw new Error('Camera permission denied');
    }

    const image = await launchCamera({
      ...PHOTO_OPTIONS,
      saveToPhotos: true,
    });

    return ensurePickerResult(image);
  }

  const image = await launchImageLibrary(PHOTO_OPTIONS);
  return ensurePickerResult(image);
}
