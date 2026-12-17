import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Without this, tailwind-merge reads the type scale as text-colour and drops
// either the size or the real colour, whichever came first.
const twMerge = extendTailwindMerge({
    extend: {
        classGroups: {
            "font-size": [
                {
                    text: [
                        "hero",
                        "display",
                        "heading",
                        "title",
                        "subheading",
                        "body",
                        "small",
                        "caption",
                    ],
                },
            ],
            rounded: ["radius-tag", "radius-control", "radius-surface"],
        },
    },
});

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
