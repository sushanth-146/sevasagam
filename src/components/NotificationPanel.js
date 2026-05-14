import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { fetchMsgList } from '../config/brahmashreeApi';
import { useAppLanguage } from '../context/AppLanguageContext';

export default function NotificationPanel({ visible, onClose }) {
  const { t } = useAppLanguage();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-10)).current;
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      setLoading(true);
      fetchMsgList()
        .then(items => {
          setMessages(items);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -10,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [opacity, translateY, visible]);

  return (
    <Modal transparent visible={visible} onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} onPress={onClose}>
        <Animated.View
          style={[
            styles.container,
            {
              opacity,
              transform: [{ translateY }],
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.title}>{t('dashboard.notifications')}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>x</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="small" />
          ) : messages.length ? (
            messages.map(item => (
              <Text key={item.id} style={styles.item}>{`\u{1F514} ${item.text}`}</Text>
            ))
          ) : (
            <Text style={styles.item}>{t('notification.empty')}</Text>
          )}
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  container: {
    position: 'absolute',
    top: 95,
    right: 16,
    width: 240,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    fontWeight: 'bold',
  },
  close: {
    fontSize: 16,
  },
  item: {
    paddingVertical: 6,
    fontSize: 14,
  },
});
