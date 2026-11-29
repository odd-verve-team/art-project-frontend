import {
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import { useRef } from 'react';

interface SpeedControlProps {
  speed: number;
  onSpeedChange: (speed: number) => void;
  skipAnimation?: boolean;
}

const MIN_SPEED = 0.1;
const MAX_SPEED = 50;
const TRACK_WIDTH = 100;

const speedToX = (s: number) =>
  ((Math.log(s) - Math.log(MIN_SPEED)) /
    (Math.log(MAX_SPEED) - Math.log(MIN_SPEED))) *
  TRACK_WIDTH;

const xToSpeed = (x: number) =>
  Math.exp(
    Math.log(MIN_SPEED) +
      (x / TRACK_WIDTH) * (Math.log(MAX_SPEED) - Math.log(MIN_SPEED)),
  );

const formatSpeed = (s: number) => {
  const r = Math.round(s * 10) / 10;
  return r % 1 === 0 ? r.toFixed(0) : r.toFixed(1);
};

export const SpeedControl = ({
  speed,
  onSpeedChange,
  skipAnimation,
}: SpeedControlProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragX = useMotionValue(speedToX(speed));

  const updateSpeed = (newX: number) => {
    const clamped = Math.max(0, Math.min(TRACK_WIDTH, newX));
    dragX.set(clamped);
    onSpeedChange(Math.round(xToSpeed(clamped) * 10) / 10);
  };

  const handlePan = (_event: PointerEvent, info: PanInfo) => {
    updateSpeed(dragX.get() + info.delta.x);
  };

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    updateSpeed(e.clientX - rect.left);
  };

  return (
    <motion.div
      className={`
        absolute left-1/2 -translate-x-1/2 flex flex-col items-center
        bottom-[clamp(100px,13.5%,195px)]
      `}
      initial={skipAnimation ? false : { opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        skipAnimation ? undefined : { duration: 0.4, ease: 'easeOut' }
      }
    >
      <motion.div
        className="px-[12px] h-[44px] flex items-center cursor-pointer select-none"
        style={{ touchAction: 'none' }}
        onPointerDown={handleTrackPointerDown}
        onPan={handlePan}
      >
        <div
          ref={trackRef}
          className="relative h-full flex items-center"
          style={{ width: TRACK_WIDTH }}
        >
          <div className="absolute w-full h-[1px] bg-background/20 rounded-full" />

          <motion.div
            className="absolute h-[1px] bg-background/50 rounded-full"
            style={{
              width: TRACK_WIDTH,
              scaleX: useTransform(dragX, (x) => x / TRACK_WIDTH),
              transformOrigin: 'left',
              willChange: 'transform',
            }}
          />

          <motion.div
            className="absolute w-[32px] h-[32px] flex items-center justify-center pointer-events-none"
            style={{
              x: dragX,
              marginLeft: -16,
              willChange: 'transform',
            }}
          >
            <span className="w-[6px] h-[6px] rounded-full bg-background/70" />
          </motion.div>
        </div>
      </motion.div>

      <span className="-mt-[6px] text-background/30 text-[10px] tracking-[0.15em] uppercase select-none">
        speed — {formatSpeed(speed)}×
      </span>
    </motion.div>
  );
};
