let sessionExpiredState = null;
const listeners = new Set();

function emitSessionExpired() {
  listeners.forEach(listener => {
    try {
      listener(sessionExpiredState);
    } catch (error) {
      // Keep notifying other listeners even if one fails.
    }
  });
}

export function getSessionExpiredState() {
  return sessionExpiredState;
}

export function subscribeToSessionExpiry(listener) {
  listeners.add(listener);
  listener(sessionExpiredState);

  return () => {
    listeners.delete(listener);
  };
}

export function triggerSessionExpired(details = {}) {
  sessionExpiredState = {
    title: details.title || '',
    message: details.message || '',
    status: Number(details.status) || 0,
    occurredAt: Date.now(),
  };
  emitSessionExpired();
}

export function clearSessionExpiredState() {
  sessionExpiredState = null;
  emitSessionExpired();
}
