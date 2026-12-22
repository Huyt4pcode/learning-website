import { useEffect, useRef, useState } from 'react';

export const formatDuration = (totalSec: number) => {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};

/**
 * Đồng hồ đếm ngược theo deadline của SERVER (bù lệch đồng hồ bằng serverNow),
 * nên mở cùng bài thi trên thiết bị khác vẫn thấy cùng thời gian còn lại.
 */
export function Countdown({ deadline, serverNow, onExpire }: { deadline: string; serverNow: string; onExpire: () => void }) {
  const offsetRef = useRef(new Date(serverNow).getTime() - Date.now());
  const end = new Date(deadline).getTime();
  const remaining = () => Math.max(0, (end - (Date.now() + offsetRef.current)) / 1000);
  const [left, setLeft] = useState(remaining);
  const fired = useRef(false);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  useEffect(() => {
    const tick = () => {
      const r = remaining();
      setLeft(r);
      if (r <= 0 && !fired.current) {
        fired.current = true;
        onExpireRef.current();
      }
    };
    tick();
    const id = window.setInterval(tick, 500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);

  const urgent = left <= 60;
  return (
    <div className={`countdown${urgent ? ' countdown-urgent' : ''}`} role="timer" aria-live={urgent ? 'assertive' : 'off'}>
      ⏱ {formatDuration(left)}
    </div>
  );
}
