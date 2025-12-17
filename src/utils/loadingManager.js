/**
 * Loading Manager
 * Singleton pattern to manage loading state from API interceptors
 * Since interceptors can't access React context directly, we use this bridge
 */
class LoadingManager {
  constructor() {
    this.startCallback = null;
    this.stopCallback = null;
    this.pendingRequests = new Set();
  }

  setCallbacks(start, stop) {
    this.startCallback = start;
    this.stopCallback = stop;
  }

  start(requestId) {
    if (requestId) {
      this.pendingRequests.add(requestId);
    }
    if (this.startCallback) {
      this.startCallback();
    }
  }

  stop(requestId) {
    if (requestId) {
      this.pendingRequests.delete(requestId);
    }
    if (this.stopCallback) {
      this.stopCallback();
    }
  }

  hasPendingRequests() {
    return this.pendingRequests.size > 0;
  }
}

export const loadingManager = new LoadingManager();

