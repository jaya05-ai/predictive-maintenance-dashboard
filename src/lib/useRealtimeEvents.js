import { useEffect, useRef, useState, useCallback } from 'react';
import { WS_URL } from './api';

export function useRealtimeEvents({ onSensorUpdate, onAlert } = {}) {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const reconnectTimer = useRef(null);
  const mountedRef = useRef(true);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;
    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (mountedRef.current) setConnected(true);
      };

      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(evt.data);
          if (data.type === 'SENSOR_UPDATE' && onSensorUpdate) {
            onSensorUpdate(data.reading);
          } else if (data.type === 'ALERT' && onAlert) {
            onAlert(data.alert);
          }
        } catch (e) {}
      };

      ws.onclose = () => {
        if (mountedRef.current) {
          setConnected(false);
          reconnectTimer.current = setTimeout(connect, 4000);
        }
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch (e) {
      if (mountedRef.current) {
        setConnected(false);
        reconnectTimer.current = setTimeout(connect, 4000);
      }
    }
  }, [onSensorUpdate, onAlert]);

  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      clearTimeout(reconnectTimer.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  return { connected };
}
