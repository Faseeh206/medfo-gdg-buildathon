import { eases } from 'animejs';
import gsap from 'gsap';

export const SCROLL_LINK_MOTION = { duration: 0.65, lerp: 0, easing: eases.outQuint };

// ScrollTrigger supplies the playhead. This timeline never runs its own clock.
// Each illustration is at its resting position when its panel is centered.
export function createChapterDepth(targets) {
    const elements = Array.from(targets);
    const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
    const intervals = Math.max(1, elements.length - 1);
    elements.forEach((element, index) => {
        const start = Math.max(0, (index - 1) / intervals);
        const end = Math.min(1, (index + 1) / intervals);
        timeline.fromTo(element,
            { y: index === 0 ? 0 : 24 },
            { y: index === elements.length - 1 ? 0 : -24, duration: end - start },
            start);
    });
    timeline.progress(0, true);
    return timeline;
}
