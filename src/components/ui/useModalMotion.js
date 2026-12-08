import { useCallback, useLayoutEffect, useRef } from 'react';

const EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';
const DURATION = 560;

export function useModalMotion(ref, open, onClose) {
    const motion = useRef(null);
    const closeCallback = useRef(onClose);
    closeCallback.current = onClose;

    useLayoutEffect(() => {
        const element = ref.current;
        if (!open || !element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
        const rect = element.getBoundingClientRect();
        const radius = getComputedStyle(element).borderRadius;
        const original = {};
        const temporary = {
            position: 'fixed', margin: '0', minWidth: '0', minHeight: '0',
            maxWidth: 'none', maxHeight: 'none', overflow: 'hidden',
            boxSizing: 'border-box', transformOrigin: 'center bottom', transition: 'none',
        };
        for (const property of Object.keys(temporary)) original[property] = element.style[property];
        const expanded = {
            width: `${rect.width}px`, height: `${rect.height}px`,
            left: `${rect.left}px`, top: `${rect.top}px`,
            borderRadius: radius, transform: 'translateY(0) scale(1)',
        };
        const collapsed = {
            width: '48px', height: '48px',
            left: `${rect.left + (rect.width - 48) / 2}px`, top: `${rect.bottom - 48}px`,
            borderRadius: '24px', transform: 'translateY(20px) scale(0.85)',
        };
        let animations = [];
        let closing = false;
        const restore = () => {
            animations.forEach(animation => animation.cancel());
            Object.assign(element.style, original);
            delete element.dataset.modalMotion;
        };
        const play = (exit = false, callback) => {
            if (closing) return;
            const style = getComputedStyle(element);
            const current = Object.fromEntries(Object.keys(expanded).map(key => [key, style[key]]));
            let target = collapsed;
            if (exit && !element.dataset.modalMotion) {
                const bounds = element.getBoundingClientRect();
                Object.assign(current, {
                    left: `${bounds.left}px`, top: `${bounds.top}px`, transform: 'none',
                });
                target = {
                    ...collapsed,
                    left: `${bounds.left + (bounds.width - 48) / 2}px`, top: `${bounds.bottom - 48}px`,
                };
            }
            const opacity = style.opacity;
            const children = [...element.children].map(child => ({
                child, opacity: getComputedStyle(child).opacity, transform: getComputedStyle(child).transform,
            }));
            animations.forEach(animation => animation.cancel());
            Object.assign(element.style, temporary);
            element.dataset.modalMotion = exit ? 'closing' : 'opening';
            closing = exit;
            const size = element.animate(exit ? [current, target] : [collapsed, expanded], {
                duration: DURATION, easing: EASING, fill: 'both', id: 'spot-modal-size',
            });
            animations = [
                size,
                element.animate([{ opacity: exit ? opacity : 0 }, { opacity: exit ? 0 : 1 }], {
                    duration: 260, easing: 'ease', fill: 'both', id: 'spot-modal-opacity',
                }),
            ];
            for (const { child, opacity: childOpacity, transform } of children) {
                animations.push(
                    child.animate([{ opacity: exit ? childOpacity : 0 }, { opacity: exit ? 0 : 1 }], {
                        duration: 280, delay: exit ? 0 : 150, easing: 'ease', fill: 'both', id: 'spot-modal-content-opacity',
                    }),
                    child.animate([
                        { transform: exit ? transform : 'translateY(16px)' },
                        { transform: exit ? 'translateY(16px)' : 'translateY(0)' },
                    ], {
                        duration: 380, delay: exit ? 0 : 150, easing: EASING, fill: 'both', id: 'spot-modal-content-rise',
                    }),
                );
            }
            size.onfinish = () => {
                if (animations[0] !== size) return;
                restore();
                closing = false;
                callback?.();
            };
        };
        motion.current = (callback) => play(true, callback);
        play();
        return () => {
            motion.current = null;
            restore();
        };
    }, [open, ref]);

    return useCallback((action) => {
        const callback = typeof action === 'function' ? action : () => closeCallback.current?.();
        if (motion.current) motion.current(callback);
        else callback();
    }, []);
}
