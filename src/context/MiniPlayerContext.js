import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const MiniPlayerContext = createContext(null);

export function MiniPlayerProvider({ children }) {
  const [currentVideo, setCurrentVideo] = useState(null);
  const [playerInstanceKey, setPlayerInstanceKey] = useState(0);

  const openVideo = useCallback(video => {
    if (!video?.videoUrl) {
      return;
    }

    const normalizedPlaylist = Array.isArray(video.playlist)
      ? video.playlist.filter(item => item?.videoUrl)
      : [];
    const normalizedIndex = Number.isInteger(video.currentIndex)
      ? video.currentIndex
      : 0;

    setCurrentVideo({
      ...video,
      playlist: normalizedPlaylist,
      currentIndex: normalizedIndex >= 0 ? normalizedIndex : 0,
    });
    setPlayerInstanceKey(prev => prev + 1);
  }, []);

  const closeVideo = useCallback(() => {
    setCurrentVideo(null);
  }, []);

  const handleVideoEnded = useCallback(() => {
    setCurrentVideo(prev => {
      if (!prev?.videoUrl) {
        return prev;
      }

      const playlist = Array.isArray(prev.playlist) ? prev.playlist : [];
      const nextIndex = Number(prev.currentIndex ?? -1) + 1;
      const nextVideo = playlist[nextIndex];

      if (!nextVideo?.videoUrl) {
        return prev;
      }

      setPlayerInstanceKey(currentKey => currentKey + 1);

      return {
        ...nextVideo,
        playlist,
        currentIndex: nextIndex,
      };
    });
  }, []);

  const value = useMemo(() => ({
    currentVideo,
    playerInstanceKey,
    openVideo,
    closeVideo,
    handleVideoEnded,
  }), [
    closeVideo,
    currentVideo,
    handleVideoEnded,
    openVideo,
    playerInstanceKey,
  ]);

  return (
    <MiniPlayerContext.Provider value={value}>
      {children}
    </MiniPlayerContext.Provider>
  );
}

export function useMiniPlayer() {
  const context = useContext(MiniPlayerContext);

  if (!context) {
    throw new Error('useMiniPlayer must be used within MiniPlayerProvider');
  }

  return context;
}
