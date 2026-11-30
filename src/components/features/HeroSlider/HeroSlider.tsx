import {
  motion,
  useMotionValue,
  useTransform,
  useReducedMotion,
  animate,
  type PanInfo,
} from 'framer-motion';
import { useEffect, useRef, useCallback, useState } from 'react';

import { useAppStore } from '@/store/useAppStore';
import { HERO_SLIDES } from '@/constants/home';

import { SpeedControl } from './SpeedControl';
import { SliderIndicator } from './SliderIndicator';

const BASE_DURATION = 10;
const SLIDER_DELAY = 1.5;
const CONTROLS_DELAY = 0.2;
const SLIDE_COPIES = [0, 1, 2, 3] as const;
const REPEAT_COUNT = SLIDE_COPIES.length;

export const HeroSlider = () => {
  const shouldReduceMotion = useReducedMotion();
  const [isFirstVisit] = useState(() => !useAppStore.getState().heroAnimated);
  const skipEntrance = !isFirstVisit || Boolean(shouldReduceMotion);

  const totalSlides = HERO_SLIDES.length;
  const progress = useMotionValue(0);
  const entranceX = useMotionValue(skipEntrance ? 0 : window.innerWidth);

  const controlsRef = useRef<ReturnType<typeof animate> | null>(null);
  const entranceRef = useRef<ReturnType<typeof animate> | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const isEntranceDone = useRef(skipEntrance);

  const [speed, setSpeed] = useState(1);
  const [showControls, setShowControls] = useState(skipEntrance);

  const scrollX = useTransform(progress, (p) => {
    const normalized = ((p % totalSlides) + totalSlides) % totalSlides;
    return `${-(normalized / totalSlides) * (100 / REPEAT_COUNT)}%`;
  });

  const stopAutoScroll = useCallback(() => {
    controlsRef.current?.stop();
  }, []);

  const startAutoScroll = useCallback(() => {
    controlsRef.current?.stop();
    if (shouldReduceMotion) return;

    const current = progress.get();
    const normalized = ((current % totalSlides) + totalSlides) % totalSlides;
    progress.set(normalized);

    const duration = BASE_DURATION / speed;
    const remainingFraction = (totalSlides - normalized) / totalSlides;

    controlsRef.current = animate(progress, totalSlides, {
      duration: duration * remainingFraction,
      ease: 'linear',
      onComplete: () => {
        progress.set(0);
        controlsRef.current = animate(progress, totalSlides, {
          duration,
          ease: 'linear',
          repeat: Infinity,
        });
      },
    });
  }, [progress, totalSlides, speed, shouldReduceMotion]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    if (skipEntrance) {
      isEntranceDone.current = true;
      return;
    }

    const startTime = Date.now();
    const images = Array.from(track.querySelectorAll('img'));

    const runEntranceAnimation = () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const viewportWidth = window.innerWidth;
          const singleSetWidth = track.scrollWidth / REPEAT_COUNT;
          const autoScrollSpeed = singleSetWidth / BASE_DURATION;
          const entranceDuration = viewportWidth / autoScrollSpeed;

          const elapsed = (Date.now() - startTime) / 1000;
          const delay = Math.max(0, SLIDER_DELAY - elapsed);

          entranceX.set(viewportWidth);
          entranceRef.current = animate(entranceX, 0, {
            duration: entranceDuration,
            ease: 'linear',
            delay,
            onComplete: () => {
              isEntranceDone.current = true;
              startAutoScroll();
              setTimeout(() => setShowControls(true), CONTROLS_DELAY * 1000);
            },
          });
        });
      });
    };

    let loadedCount = 0;
    const incompleteImages = images.filter((img) => !img.complete);

    const onImageLoad = () => {
      loadedCount++;
      if (loadedCount >= incompleteImages.length) {
        runEntranceAnimation();
      }
    };

    if (incompleteImages.length === 0) {
      runEntranceAnimation();
    } else {
      incompleteImages.forEach((img) => {
        img.addEventListener('load', onImageLoad);
        img.addEventListener('error', onImageLoad);
      });
    }

    return () => {
      incompleteImages.forEach((img) => {
        img.removeEventListener('load', onImageLoad);
        img.removeEventListener('error', onImageLoad);
      });
      entranceRef.current?.stop();
      controlsRef.current?.stop();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- runs once on mount

  useEffect(() => {
    if (isEntranceDone.current) {
      startAutoScroll();
    }
    return () => controlsRef.current?.stop();
  }, [startAutoScroll]);

  const handleSliderPanStart = () => {
    if (!isEntranceDone.current) return;
    stopAutoScroll();
  };

  const handleSliderPan = (_event: PointerEvent, info: PanInfo) => {
    if (!isEntranceDone.current || !trackRef.current) return;
    const singleSetWidth = trackRef.current.scrollWidth / REPEAT_COUNT;
    const deltaProgress = (-info.delta.x / singleSetWidth) * totalSlides;
    progress.set(progress.get() + deltaProgress);
  };

  const handleSliderPanEnd = () => {
    if (!isEntranceDone.current) return;
    startAutoScroll();
  };

  return (
    <>
      <motion.div
        className="w-full z-0 absolute top-1/2 -translate-y-1/2 overflow-hidden select-none cursor-grab active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        onDragStart={(e) => e.preventDefault()}
        onPanStart={handleSliderPanStart}
        onPan={handleSliderPan}
        onPanEnd={handleSliderPanEnd}
      >
        <motion.div style={{ x: entranceX, willChange: 'transform' }}>
          <motion.div
            ref={trackRef}
            className="w-max flex items-center"
            style={{ x: scrollX, willChange: 'transform' }}
          >
            {SLIDE_COPIES.map((copyIndex) =>
              HERO_SLIDES.map((slide) => (
                <img
                  key={`${copyIndex}-${slide.id}`}
                  src={slide.image}
                  alt={copyIndex === 0 ? slide.alt : ''}
                  aria-hidden={copyIndex > 0 ? true : undefined}
                  loading="eager"
                  decoding="sync"
                  className="w-auto h-[clamp(100px,25svh,270px)] mr-[clamp(8px,1vw,16px)] object-cover shrink-0 select-none pointer-events-none"
                  draggable={false}
                />
              )),
            )}
          </motion.div>
        </motion.div>
      </motion.div>

      {showControls && (
        <>
          <SliderIndicator
            progress={progress}
            totalSlides={totalSlides}
            onScrubStart={stopAutoScroll}
            onScrubEnd={startAutoScroll}
            skipAnimation={skipEntrance}
          />
          <SpeedControl
            speed={speed}
            onSpeedChange={setSpeed}
            skipAnimation={skipEntrance}
          />
        </>
      )}
    </>
  );
};
