import {
  CommonActions,
  createNavigationContainerRef,
} from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export function resetToStart() {
  if (!navigationRef.isReady()) {
    return;
  }

  navigationRef.reset({
    index: 0,
    routes: [{ name: 'Splash' }],
  });
}

export function navigateToDashboard(navigation) {
  const action = CommonActions.reset({
    index: 0,
    routes: [{ name: 'Dashboard' }],
  });

  if (navigation?.dispatch) {
    navigation.dispatch(action);
    return;
  }

  if (navigationRef.isReady()) {
    navigationRef.dispatch(action);
  }
}
