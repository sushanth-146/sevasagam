import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  StatusBar,
} from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import CurvedDashboardShape from '../components/svg/CurvedDashboardShape';
import CircularAvatar from '../components/ui/CircularAvatar';
import NotificationPanel from '../components/NotificationPanel';
import SideBar from '../components/SideBar';
import HomeIcon from '../assets/icons/NewHomeIcon.png';
import NotificationIcon from '../assets/icons/NewNotificationIcon.png';
import MenuIcon from '../assets/icons/MenuIcon.png';
import { fonts } from '../theme/fonts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { navigateToDashboard } from '../navigation/navigationRef';
import { loadMergedMemberProfile } from '../utils/memberProfile';

const DEFAULT_MEMBER = {
  name: '',
  photoUri: '',
};

let cachedHeaderMember = DEFAULT_MEMBER;

export default function Header() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const route = useRoute();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [member, setMember] = useState(cachedHeaderMember);

  const navigation = useNavigation(); 
  const headerTopPadding = Math.max(insets.top, 10);
  const headerHeight = useMemo(
    () => Math.max(118, headerTopPadding + 72),
    [headerTopPadding],
  );

  const goToProfile = () => {          
    navigation.navigate('Profile');    
  };

  const handleHomePress = useCallback(() => {
    if (route.name === 'Dashboard') {
      return;
    }

    navigateToDashboard(navigation);
  }, [navigation, route.name]);

  const loadMember = useCallback(async () => {
    const hasCachedMember = Boolean(
      cachedHeaderMember.name || cachedHeaderMember.photoUri,
    );

    try {
      const { mergedMember, hasAnyData } = await loadMergedMemberProfile();

      if (hasAnyData) {
        cachedHeaderMember = {
          name: mergedMember.fullName || '',
          photoUri: mergedMember.photoUri || '',
        };
        setMember(cachedHeaderMember);
        return;
      }
    } catch (e) {
      if (hasCachedMember) {
        setMember(cachedHeaderMember);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadMember();
    }, [loadMember]),
  );

  return (
    <View style={[styles.topShape, { height: headerHeight }]}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />

      <View style={styles.curveWrap} pointerEvents="none">
        <CurvedDashboardShape width={width + 24} height={headerHeight} />
      </View>

      <View style={[styles.headerRow, { paddingTop: headerTopPadding }]}>
        <TouchableOpacity
          style={styles.profileRow}
          onPress={goToProfile}
          activeOpacity={0.85}
        >
          <CircularAvatar uri={member.photoUri} />
          <Text style={styles.nameText} numberOfLines={1} ellipsizeMode="tail">
            {member.name || ' '}
          </Text>
        </TouchableOpacity>

        <View style={styles.rightIcons}>
          <TouchableOpacity onPress={handleHomePress}>
            <Image source={HomeIcon} style={styles.homeIcon} />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setShowNotifications(true)}>
            <Image source={NotificationIcon} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowSidebar(true)}
            style={styles.sidebarWrapper}
          >
            <Image source={MenuIcon} />
          </TouchableOpacity>
        </View>
      </View>

      <NotificationPanel
        visible={showNotifications}
        onClose={() => setShowNotifications(false)}
      />

      <SideBar 
        visible={showSidebar} 
        onClose={() => setShowSidebar(false)} 
        navigation={navigation}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topShape: {
    position: 'relative',
    overflow: 'hidden',
  },
  curveWrap: {
    ...StyleSheet.absoluteFillObject,
    left: -18,
    right: -18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    minHeight: 118,
  },
  profileRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16,
  },
  sidebarWrapper: {
    marginLeft: 16,
  },
  homeIcon: {
    width: 32,
    height: 32,
    resizeMode: 'contain',
    marginRight: 10,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  nameText: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
    color: '#000000',
    flexShrink: 1,
    marginLeft: 12,
  },
});
