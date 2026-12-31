"use client";

import { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type ToolbarRevealProps = {
    visible: boolean;
    children: ReactNode;
};

const ToolbarReveal = ({ visible, children }: ToolbarRevealProps) => {
    const reduceMotion = useReducedMotion();

    return (
        <AnimatePresence initial={false}>
            {visible && (
                <motion.div
                    initial={{
                        width: 0,
                        opacity: 0,
                        marginLeft: "-0.75rem",
                        overflow: "hidden",
                    }}
                    animate={{
                        width: "auto",
                        opacity: 1,
                        marginLeft: 0,
                        transitionEnd: { overflow: "visible" },
                    }}
                    exit={{
                        width: 0,
                        opacity: 0,
                        marginLeft: "-0.75rem",
                        overflow: "hidden",
                    }}
                    transition={
                        reduceMotion
                            ? { duration: 0 }
                            : {
                                  type: "tween",
                                  duration: 0.2,
                                  ease: "easeOut",
                              }
                    }
                    className="shrink-0"
                >
                    {children}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default ToolbarReveal;
