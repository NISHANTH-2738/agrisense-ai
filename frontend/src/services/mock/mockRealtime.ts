type Listener = (payload: any) => void;

class MockRealtime {
  private listeners: Listener[] = [];

  subscribe(listener: Listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  emit(eventType: string, payload: any) {
    // We simulate Supabase payload shape
    const wrappedPayload = {
      eventType: eventType,
      new: payload,
      old: null,
    };
    
    this.listeners.forEach(listener => listener(wrappedPayload));
  }
}

export const mockRealtime = new MockRealtime();
