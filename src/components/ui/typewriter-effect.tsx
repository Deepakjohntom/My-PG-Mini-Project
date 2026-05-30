import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface TypewriterEffectProps {
    words: string[];
    className?: string;
    cursorClassName?: string;
    loop?: boolean;
    typeSpeed?: number;
    deleteSpeed?: number;
    delay?: number;
}

export function TypewriterEffect({
    words,
    className,
    cursorClassName,
    loop = true,
    typeSpeed = 100,
    deleteSpeed = 50,
    delay = 2000,
}: TypewriterEffectProps) {
    const [currentWordIndex, setCurrentWordIndex] = useState(0);
    const [currentText, setCurrentText] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        let timeout: NodeJS.Timeout;

        if (isDeleting) {
            if (currentText.length > 0) {
                timeout = setTimeout(() => {
                    setCurrentText((prev) => prev.slice(0, -1));
                }, deleteSpeed);
            } else {
                setIsDeleting(false);
                setCurrentWordIndex((prev) => (prev + 1) % words.length);
                if (!loop && currentWordIndex === words.length - 1) {
                    // If not looping and reached the end, stop deletion
                    setIsDeleting(true); // Keep it empty? Or stop? 
                    // Actually, if !loop, we usually want to stop at the last word fully typed.
                    // Let's adjust logic below for !loop.
                }
            }
        } else {
            const currentWord = words[currentWordIndex];
            if (currentText.length < currentWord.length) {
                timeout = setTimeout(() => {
                    setCurrentText((prev) => currentWord.slice(0, prev.length + 1));
                }, typeSpeed);
            } else {
                if (loop || currentWordIndex < words.length - 1) {
                    timeout = setTimeout(() => {
                        setIsDeleting(true);
                    }, delay);
                }
            }
        }

        return () => clearTimeout(timeout);
    }, [currentText, isDeleting, currentWordIndex, words, typeSpeed, deleteSpeed, delay, loop]);

    return (
        <span className={cn("inline-block", className)}>
            {currentText}
            <span className={cn("animate-pulse ml-1", cursorClassName)}>|</span>
        </span>
    );
}
