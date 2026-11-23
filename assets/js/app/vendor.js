import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import Lenis from 'lenis';
import barba from '@barba/core';
import motion from '../../../assets/json/motion.json';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, CustomEase, SplitText, DrawSVGPlugin, Draggable, InertiaPlugin);

Object.entries(motion.ease).forEach(([name, curve]) => CustomEase.create(name, curve.join(',')));

gsap.defaults({ ease: 'signature', duration: 0.7 });

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const lenis = new Lenis({
    anchors: true,
    lerp: 0.165,
    wheelMultiplier: 1.25,
    smoothWheel: !reduceMotion.matches,
    prevent: (node) => node.classList?.contains('consent_prefs_popup'),
});

reduceMotion.addEventListener('change', (e) => {
    lenis.options.smoothWheel = !e.matches;
});

lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

window.gsap = gsap;
window.ScrollTrigger = ScrollTrigger;
window.ScrollToPlugin = ScrollToPlugin;
window.CustomEase = CustomEase;
window.SplitText = SplitText;
window.DrawSVGPlugin = DrawSVGPlugin;
window.Draggable = Draggable;
window.InertiaPlugin = InertiaPlugin;
window.Lenis = Lenis;
window.barba = barba;
window.__lenis = lenis;
window.__motion = motion;
window.__reduceMotion = reduceMotion;

export { gsap, ScrollTrigger, ScrollToPlugin, CustomEase, SplitText, DrawSVGPlugin, Lenis, barba, motion };