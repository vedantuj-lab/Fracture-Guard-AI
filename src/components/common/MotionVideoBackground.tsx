import React, { useEffect, useRef } from 'react';

const VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261201_153246_e82ad014-d624-4cfb-8c32-fa968f07f47f.mp4';
const POSTER_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd2ol7oe51mr4n9.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fadf7bc8c-e291-4faa-93f6-582944da24ee.png&w=1920&q=85';

export const MotionVideoBackground: React.FC = () => {
  const vid1Ref = useRef<HTMLVideoElement | null>(null);
  const vid2Ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const isReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (isReducedMotion) return;

    const vid1 = vid1Ref.current;
    const vid2 = vid2Ref.current;

    if (!vid1 || !vid2) return;

    vid1.crossOrigin = 'anonymous';
    vid1.src = VIDEO_URL;

    vid2.crossOrigin = 'anonymous';
    vid2.src = VIDEO_URL;

    let animFrameId: number;
    let cur = vid1;
    let nxt = vid2;
    let busy = false;
    const FADE = 1.2;

    const handleLoadedData = () => {
      vid1.classList.add('on');
      vid1.play().catch(() => {
        // Auto-play fallback
      });
    };

    vid1.addEventListener('loadeddata', handleLoadedData);

    const tick = () => {
      if (!busy && cur.duration && cur.currentTime >= cur.duration - FADE) {
        busy = true;
        nxt.getAnimations().forEach((a) => a.cancel());
        nxt.style.opacity = '0';
        nxt.currentTime = 0;
        nxt.style.zIndex = '2';
        cur.style.zIndex = '1';

        nxt
          .play()
          .then(() => {
            const anim = nxt.animate(
              [{ opacity: 0 }, { opacity: 1 }],
              { duration: FADE * 1000, easing: 'ease-in-out', fill: 'forwards' }
            );
            anim.onfinish = () => {
              nxt.style.opacity = '1';
              cur.pause();
              cur.style.transition = 'none';
              const temp = cur;
              cur = nxt;
              nxt = temp;
              busy = false;
            };
          })
          .catch(() => {
            busy = false;
          });
      }
      animFrameId = requestAnimationFrame(tick);
    };

    animFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animFrameId);
      vid1.removeEventListener('loadeddata', handleLoadedData);
    };
  }, []);

  return (
    <div
      className="bg-ms"
      style={{
        backgroundImage: `url('${POSTER_URL}')`,
      }}
    >
      <video
        ref={vid1Ref}
        muted
        playsInline
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-300"
      />
      <video
        ref={vid2Ref}
        muted
        playsInline
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-0"
      />
    </div>
  );
};
