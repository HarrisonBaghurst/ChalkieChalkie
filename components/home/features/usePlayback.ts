import { useCallback, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

export const usePlayback = <T extends HTMLElement>() => {
    const ref = useRef<T>(null);
    const inView = useInView(ref, { once: true, amount: 0.5 });
    const reduceMotion = useReducedMotion();
    const [run, setRun] = useState(0);
    const [done, setDone] = useState(false);

    const finish = useCallback(() => setDone(true), []);
    const replay = () => {
        setDone(false);
        setRun((count) => count + 1);
    };

    return {
        ref,
        ready: inView || !!reduceMotion,
        reduceMotion,
        run,
        finish,
        showReplay: done && !reduceMotion,
        replay,
    };
};
