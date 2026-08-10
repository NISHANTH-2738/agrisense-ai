type Listener = (payload: any) => void;

class MockRealtime {
  private listeners: Record<string, Listener[]> = {};

  on(eventType: string, listener: Listener) {
    if (!this.listeners[eventType]) {
      this.listeners[eventType] = [];
    }
    this.listeners[eventType].push(listener);
    return () => this.off(eventType, listener);
  }

  off(eventType: string, listener: Listener) {
    if (!this.listeners[eventType]) return;
    this.listeners[eventType] = this.listeners[eventType].filter(l => l !== listener);
  }

  // Legacy subscribe method that defaults to 'INSERT' to not break existing code
  subscribe(listener: Listener) {
    return this.on('INSERT', listener);
  }

  emit(eventType: string, payload: any) {
    // We simulate Supabase payload shape for INSERT, but pass raw payload for other events
    const wrappedPayload = eventType === 'INSERT' ? {
      eventType: eventType,
      new: payload,
      old: null,
    } : payload;
    
    if (this.listeners[eventType]) {
      this.listeners[eventType].forEach(listener => listener(wrappedPayload));
    }
  }
}

export const mockRealtime = new MockRealtime();
