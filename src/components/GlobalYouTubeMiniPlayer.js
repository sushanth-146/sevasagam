import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Linking,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { useMiniPlayer } from '../context/MiniPlayerContext';
import { colors } from '../theme/colors';
import { fonts } from '../theme/fonts';
import { getYouTubeVideoId } from '../utils/youtube';

const MINI_PLAYER_SIZES = {
  compact: {
    width: 220,
    frameHeight: 108,
    playerHeight: 88,
  },
  large: {
    width: 280,
    frameHeight: 158,
    playerHeight: 138,
  },
};

export default function GlobalYouTubeMiniPlayer() {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const {
    currentVideo,
    playerInstanceKey,
    closeVideo,
    handleVideoEnded,
  } = useMiniPlayer();

  const videoId = useMemo(
    () => getYouTubeVideoId(currentVideo?.videoUrl),
    [currentVideo?.videoUrl],
  );
  const [shouldPlay, setShouldPlay] = useState(false);
  const [sizeMode, setSizeMode] = useState('compact');
  const [shellHeight, setShellHeight] = useState(156);
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const handlePlayerStateChange = useCallback(state => {
    if (state === 'ended') {
      handleVideoEnded();
    }
  }, [handleVideoEnded]);

  const handleOpenExternally = async () => {
    if (!currentVideo?.videoUrl) {
      return;
    }

    if (videoId) {
      const appUrl = `vnd.youtube://${videoId}`;
      const canOpenYoutubeApp = await Linking.canOpenURL(appUrl);

      if (canOpenYoutubeApp) {
        await Linking.openURL(appUrl);
        return;
      }
    }

    await Linking.openURL(currentVideo.videoUrl);
  };

  useEffect(() => {
    if (!videoId) {
      setShouldPlay(false);
      return undefined;
    }

    setShouldPlay(false);

    const timeoutId = setTimeout(() => {
      setShouldPlay(true);
    }, 80);

    return () => clearTimeout(timeoutId);
  }, [playerInstanceKey, videoId]);

  const handlePlayerReady = useCallback(() => {
    setShouldPlay(false);

    setTimeout(() => {
      setShouldPlay(true);
    }, 0);
  }, []);
  const toggleSizeMode = useCallback(() => {
    setSizeMode(prev => (prev === 'compact' ? 'large' : 'compact'));
  }, []);
  const playerSize = MINI_PLAYER_SIZES[sizeMode] || MINI_PLAYER_SIZES.compact;
  const isCompact = sizeMode === 'compact';
  const clampPosition = useCallback((x, y) => {
    const maxX = Math.max(12, screenWidth - playerSize.width - 12);
    const maxY = Math.max(12, screenHeight - shellHeight - 12);

    return {
      x: Math.min(Math.max(12, x), maxX),
      y: Math.min(Math.max(12, y), maxY),
    };
  }, [playerSize.width, screenHeight, screenWidth, shellHeight]);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return Math.abs(gestureState.dx) > 4 || Math.abs(gestureState.dy) > 4;
    },
    onPanResponderGrant: () => {
      pan.stopAnimation(value => {
        dragOffsetRef.current = value;
      });
    },
    onPanResponderMove: (_, gestureState) => {
      const nextPosition = clampPosition(
        dragOffsetRef.current.x + gestureState.dx,
        dragOffsetRef.current.y + gestureState.dy,
      );

      pan.setValue(nextPosition);
    },
    onPanResponderRelease: (_, gestureState) => {
      const nextPosition = clampPosition(
        dragOffsetRef.current.x + gestureState.dx,
        dragOffsetRef.current.y + gestureState.dy,
      );

      dragOffsetRef.current = nextPosition;
      pan.setValue(nextPosition);
    },
    onPanResponderTerminate: (_, gestureState) => {
      const nextPosition = clampPosition(
        dragOffsetRef.current.x + gestureState.dx,
        dragOffsetRef.current.y + gestureState.dy,
      );

      dragOffsetRef.current = nextPosition;
      pan.setValue(nextPosition);
    },
  }), [clampPosition, pan]);

  useEffect(() => {
    const nextPosition = clampPosition(
      dragOffsetRef.current.x || screenWidth - playerSize.width - 12,
      dragOffsetRef.current.y || screenHeight - shellHeight - 12,
    );

    dragOffsetRef.current = nextPosition;
    pan.setValue(nextPosition);
  }, [clampPosition, pan, playerSize.width, screenHeight, screenWidth, shellHeight]);

  if (!currentVideo?.videoUrl || !videoId) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      <Animated.View
        style={[
          styles.shell,
          {
            width: playerSize.width,
            transform: pan.getTranslateTransform(),
          },
        ]}
        {...panResponder.panHandlers}
        onLayout={event => {
          setShellHeight(event.nativeEvent.layout.height);
        }}
      >
        <View style={[styles.playerWrap, { height: playerSize.frameHeight }]}>
          <YoutubePlayer
            key={`${videoId}-${playerInstanceKey}`}
            height={playerSize.playerHeight}
            play={shouldPlay}
            videoId={videoId}
            forceAndroidAutoplay
            onReady={handlePlayerReady}
            onChangeState={handlePlayerStateChange}
          />
        </View>

        <View style={[styles.infoRow, isCompact && styles.infoRowCompact]}>
          <View style={[styles.infoText, isCompact && styles.infoTextCompact]}>
            <Text numberOfLines={1} style={styles.title}>
              {currentVideo?.title || 'Now Playing'}
            </Text>
            <Text numberOfLines={1} style={styles.subtitle}>
              {currentVideo?.singer || 'YouTube'}
            </Text>
          </View>

          <View style={[styles.controlsWrap, isCompact && styles.controlsWrapCompact]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={toggleSizeMode}
              style={styles.resizeButton}
            >
              <Text style={styles.resizeButtonText}>
                {sizeMode === 'compact' ? 'Large' : 'Small'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleOpenExternally}
              style={styles.actionButton}
            >
              <Text style={styles.actionText}>Open</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={closeVideo}
              style={styles.closeButton}
            >
              <Text style={styles.closeText}>X</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  shell: {
    position: 'absolute',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E0B97C',
    elevation: 12,
  },
  playerWrap: {
    backgroundColor: '#000000',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#FFF7EA',
  },
  infoRowCompact: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    marginRight: 8,
  },
  infoTextCompact: {
    marginRight: 0,
    marginBottom: 8,
    width: '100%',
  },
  controlsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlsWrapCompact: {
    width: '100%',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
    color: '#000000',
  },
  subtitle: {
    marginTop: 1,
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.textPrimary,
  },
  resizeButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CC7604',
    marginRight: 6,
  },
  resizeButtonText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: '#000000',
  },
  actionButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#FEEE7F',
    borderWidth: 1,
    borderColor: '#CC7604',
    marginRight: 6,
  },
  actionText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    color: '#000000',
  },
  closeButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#CC7604',
  },
  closeText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: '#FFFFFF',
  },
});
