import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";

interface NumberFlowProps {
    value: number;
    duration?: number;
    prefix?: string;
    suffix?: string;
    className?: string;
    delay?: number;
}

export function NumberFlow({
    value,
    duration = 2000,
    prefix = "",
    suffix = "",
    className,
    delay = 0
}: NumberFlowProps) {
    const [count, setCount] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const elementRef = useRef<HTMLSpanElement>(null);
    const hasAnimated = useRef(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && !hasAnimated.current) {
                    setIsVisible(true);
                    hasAnimated.current = true;
                }
            },
            { threshold: 0.1 }
        );

        if (elementRef.current) {
            observer.observe(elementRef.current);
        }

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isVisible) return;

        let startTime: number | null = null;
        let animationFrameId: number;
        let timeoutId: NodeJS.Timeout;

        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = timestamp - startTime;
            const percentage = Math.min(progress / duration, 1);

            // Easing function (easeOutExpo)
            const easeOutExpo = (x: number): number => {
                return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
            };

            const currentCount = Math.floor(easeOutExpo(percentage) * value);
            setCount(currentCount);

            if (progress < duration) {
                animationFrameId = requestAnimationFrame(animate);
            } else {
                setCount(value);
            }
        };

        timeoutId = setTimeout(() => {
            animationFrameId = requestAnimationFrame(animate);
        }, delay);

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
        };
    }, [value, duration, delay, isVisible]);

    return (
        <span ref={elementRef} className={cn("inline-flex items-center", className)}>
            {prefix}{count}{suffix}
        </span>
    );
}
