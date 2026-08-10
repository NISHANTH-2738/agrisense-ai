import { useEffect, useRef } from 'react';
import { supabase } from '../services/supabase/client';
import { useRealtimeStore } from '../stores/realtimeStore';
import { normalizeSensorReading } from '../utils/normalizeSensorReading';
import type { RawSensorReading } from '../types/sensor';
import { mockRealtime } from '../services/mock/mockRealtime';
import { useUiStore } from '../stores/uiStore';

export function useLiveSensorReadings() {
  const setStatus = useRealtimeStore((state) => state.setStatus);
  const addReading = useRealtimeStore((state) => state.addReading);
  
  // Track retries for exponential backoff
  const retryCount = useRef(0);
  const maxRetries = 5;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  
  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let mockUnsubscribe: (() => void) | null = null;
    let mounted = true;

    const connect = () => {
      if (!mounted) return;
      setStatus('CONNECTING');

      if (useUiStore.getState().useMockData) {
        // MOCK MODE: Bypass Supabase completely
        mockUnsubscribe = mockRealtime.subscribe((payload: any) => {
          if (payload.eventType === 'INSERT' && payload.new) {
            const normalized = normalizeSensorReading(payload.new as RawSensorReading);
            addReading(normalized);
          }
        });
        setStatus('LIVE');
        return;
      }

      // PRODUCTION MODE: Supabase Realtime
      channel = supabase
        .channel('public:live_sensor_readings')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'live_sensor_readings' },
          (payload) => {
            if (payload.new) {
              const normalized = normalizeSensorReading(payload.new as RawSensorReading);
              addReading(normalized);
            }
          }
        )
        .subscribe((status, err) => {
          if (!mounted) return;
          
          if (status === 'SUBSCRIBED') {
            setStatus('LIVE');
            retryCount.current = 0; // Reset retries on success
          } else if (status === 'CLOSED') {
            setStatus('OFFLINE');
          } else if (status === 'CHANNEL_ERROR') {
            setStatus('ERROR');
            console.error('Supabase Realtime Channel Error:', err);
            
            // Exponential backoff logic
            if (retryCount.current < maxRetries) {
              const backoffMs = Math.min(1000 * Math.pow(2, retryCount.current), 30000); // Max 30s
              retryCount.current++;
              setStatus('RECONNECTING');
              
              if (timeoutRef.current) clearTimeout(timeoutRef.current);
              timeoutRef.current = setTimeout(connect, backoffMs);
            }
          }
        });
    };

    connect();

    // Cleanup function
    return () => {
      mounted = false;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (mockUnsubscribe) mockUnsubscribe();
      if (channel) {
        supabase.removeChannel(channel);
      }
      setStatus('OFFLINE');
    };
  }, [addReading, setStatus]);
}
