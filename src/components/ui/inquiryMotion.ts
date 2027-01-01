// Use a single native timeline for the glass, controls and copy. A busy
// main thread must not hold the panel at the last JavaScript frame.
const OPEN_MS = 420;
const CLOSE_MS = 340;
const ease = 'cubic-bezier(0.32, 0.08, 0.32, 0.96)';

export function createInquiryMotion(onClosed: () => void) {
  const animations: Animation[] = [];
  let opening = false;
  const rate = () => opening ? 1 : -OPEN_MS / CLOSE_MS;

  function move(
    el: Element, from: Keyframe, to: Keyframe,
    start = 0, end = 1, easing = ease,
  ) {
    // All parts share a duration, including the holds at either end of a
    // stagger, so a reversal always starts at the same pose for every part.
    const frames: Keyframe[] = [];
    if (start > 0) frames.push({ ...from, offset: 0 });
    frames.push({ ...from, offset: start, easing }, { ...to, offset: end });
    if (end < 1) frames.push({ ...to, offset: 1 });
    const animation = el.animate(frames, { duration: OPEN_MS, fill: 'both' });
    if (!animations.length) {
      animation.onfinish = () => {
        if (!opening && animation.currentTime === 0) onClosed();
      };
    }
    animations.push(animation);
  }

  function clear() {
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations.length = 0;
  }

  // Keep the compositor's existing layers and clock when going back, even
  // if the user changes direction while the panel is still travelling.
  function play(open: boolean, reduced: boolean, build: () => void) {
    opening = open;
    if (!open && (reduced || !Number(animations[0]?.currentTime))) {
      onClosed();
      return;
    }
    if (!animations.length) build();
    for (const animation of animations) {
      animation.updatePlaybackRate(rate());
      if (reduced) animation.finish();
      else if (animation.playState === 'finished') animation.play();
    }
  }

  function remeasure(build: () => void) {
    if (!animations.length) return;
    const time = Number(animations[0].currentTime);
    clear();
    build();
    for (const animation of animations) {
      animation.playbackRate = rate();
      animation.currentTime = time;
    }
  }

  return { move, play, remeasure, clear };
}
