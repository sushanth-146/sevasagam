import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppState,
  Linking,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import WebView from 'react-native-webview';
import YoutubePlayer from 'react-native-youtube-iframe';
import Orientation from 'react-native-orientation-locker';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { useMiniPlayer } from '../context/MiniPlayerContext';
import { useAppLanguage } from '../context/AppLanguageContext';

const getYouTubeVideoId = rawUrl => {
  if (!rawUrl) {
    return '';
  }

  const shortMatch = rawUrl.match(/youtu\.be\/([^?&/]+)/i);
  if (shortMatch?.[1]) {
    return shortMatch[1];
  }

  const watchMatch = rawUrl.match(/[?&]v=([^?&/]+)/i);
  if (watchMatch?.[1]) {
    return watchMatch[1];
  }

  const embedMatch = rawUrl.match(/youtube\.com\/embed\/([^?&/]+)/i);
  if (embedMatch?.[1]) {
    return embedMatch[1];
  }

  return '';
};

const getEmbedUrl = rawUrl => {
  if (!rawUrl) {
    return '';
  }

  try {
    const videoId = getYouTubeVideoId(rawUrl);
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
    }
  } catch (error) {
    return rawUrl;
  }

  return rawUrl;
};

export default function YouTubePlayer({ navigation, route }) {
  const { t } = useAppLanguage();
  const {
    videoUrl,
    title,
    singer,
    playlist,
    currentIndex,
  } = route.params ?? {};
  const { openVideo } = useMiniPlayer();

  const embedUrl = useMemo(() => getEmbedUrl(videoUrl), [videoUrl]);
  const youtubeVideoId = useMemo(() => getYouTubeVideoId(videoUrl), [videoUrl]);
  const isWebViewAvailable = Boolean(WebView);
  const [hasYoutubeError, setHasYoutubeError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (!youtubeVideoId) {
      return;
    }

    openVideo({
      videoUrl,
      title,
      singer,
      playlist,
      currentIndex,
    });

    navigation.goBack();
  }, [currentIndex, navigation, openVideo, playlist, singer, title, videoUrl, youtubeVideoId]);

  useFocusEffect(
    useCallback(() => {
      Orientation.lockToPortrait();

      const appStateSubscription = AppState.addEventListener('change', nextState => {
        if (nextState === 'active' && !isFullscreen) {
          Orientation.lockToPortrait();
        }
      });

      return () => {
        appStateSubscription.remove();
        Orientation.lockToPortrait();
      };
    }, [isFullscreen]),
  );

  const handleOpenExternally = async () => {
    if (!videoUrl) {
      return;
    }

    Orientation.lockToPortrait();

    if (youtubeVideoId) {
      const appUrl = `vnd.youtube://${youtubeVideoId}`;
      const canOpenYoutubeApp = await Linking.canOpenURL(appUrl);

      if (canOpenYoutubeApp) {
        await Linking.openURL(appUrl);
        return;
      }
    }

    await Linking.openURL(videoUrl);
  };

  const handleFullScreenChange = useCallback(fullscreen => {
    setIsFullscreen(fullscreen);

    if (fullscreen) {
      Orientation.lockToLandscape();
      return;
    }

    Orientation.lockToPortrait();
  }, []);

  const handleWebViewMessage = event => {
    const message = event?.nativeEvent?.data;

    if (message === 'YOUTUBE_EMBED_BLOCKED') {
      handleOpenExternally().catch(() => {});
    }
  };

  if (youtubeVideoId) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            Orientation.lockToPortrait();
            navigation.goBack();
          }}
          style={styles.headerButton}
        >
          <Text style={styles.headerButtonText}>{t('player.back')}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('player.liveProgram')}</Text>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleOpenExternally}
          style={styles.headerButton}
        >
          <Text style={styles.headerButtonText}>{t('player.open')}</Text>
        </TouchableOpacity>
      </View>

      {youtubeVideoId && !hasYoutubeError ? (
        <View style={styles.playerContainer}>
          <YoutubePlayer
            height={240}
            play
            videoId={youtubeVideoId}
            webViewStyle={styles.youtubeWebView}
            onError={() => setHasYoutubeError(true)}
            onFullScreenChange={handleFullScreenChange}
          />
          <View style={styles.playerHint}>
            <Text style={styles.playerHintText}>
              {t('player.restrictedHint')}
            </Text>
            <TouchableOpacity
              activeOpacity={0.8}
            onPress={handleOpenExternally}
            style={styles.fallbackButton}
          >
              <Text style={styles.fallbackButtonText}>{t('player.openInYoutube')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : youtubeVideoId ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>{t('player.unavailable')}</Text>
          <Text style={styles.emptyStateText}>
            {t('player.unavailableBody')}
          </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={handleOpenExternally}
            style={styles.fallbackButton}
          >
            <Text style={styles.fallbackButtonText}>{t('player.openInYoutube')}</Text>
          </TouchableOpacity>
        </View>
      ) : embedUrl && isWebViewAvailable ? (
        <WebView
          source={{ uri: embedUrl }}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          originWhitelist={['*']}
          onError={() => handleOpenExternally().catch(() => {})}
          onHttpError={() => handleOpenExternally().catch(() => {})}
          onMessage={handleWebViewMessage}
          injectedJavaScript={`
            (function () {
              var blockedPhrases = [
                'video unavailable',
                'playback on other websites has been disabled',
                'watch this video on youtube',
                'this video is not available'
              ];

              function checkForBlockedPlayback() {
                var text = (document.body && document.body.innerText || '').toLowerCase();
                var blocked = blockedPhrases.some(function (phrase) {
                  return text.indexOf(phrase) !== -1;
                });

                if (blocked && window.ReactNativeWebView) {
                  window.ReactNativeWebView.postMessage('YOUTUBE_EMBED_BLOCKED');
                }
              }

              setInterval(checkForBlockedPlayback, 1000);
              setTimeout(checkForBlockedPlayback, 1500);
              true;
            })();
          `}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateTitle}>
            {embedUrl ? t('player.unavailable') : t('player.videoUnavailable')}
          </Text>
          <Text style={styles.emptyStateText}>
            {embedUrl
              ? t('player.webPlayerUnavailable')
              : t('player.couldNotLoad')}
          </Text>
          {videoUrl ? (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleOpenExternally}
              style={styles.fallbackButton}
            >
              <Text style={styles.fallbackButtonText}>{t('player.openInYoutube')}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5D2AE',
    backgroundColor: colors.background,
  },
  headerTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  headerButton: {
    minWidth: 52,
  },
  headerButtonText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#CC7604',
  },
  webview: {
    flex: 1,
    backgroundColor: '#000000',
  },
  playerContainer: {
    flex: 1,
    paddingTop: 24,
    backgroundColor: '#000000',
  },
  youtubeWebView: {
    opacity: 0.99,
  },
  playerHint: {
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: 'center',
  },
  playerHintText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyStateTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 20,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyStateText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  fallbackButton: {
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#CC7604',
  },
  fallbackButtonText: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
