"use client";

import {
    Block,
    Caption,
    Code,
    Note,
    Section,
    TypeSpecimen,
} from "../primitives";

const Typography = () => (
    <Section
        id="typography"
        title="Typography"
        intro={
            <>
                Eight semantic steps, declared in <Code>@layer components</Code> in{" "}
                <Code>app/globals.css</Code>. Each one bundles a family, a fluid{" "}
                <Code>clamp()</Code> size and a line height, so picking a step
                picks all three. Always use a step — never a raw{" "}
                <Code>text-sm</Code> / <Code>text-lg</Code> utility, and never a
                bare <Code>font-size</Code>.
            </>
        }
    >
        <Block title="The scale">
            <div className="flex flex-col gap-6">
                <TypeSpecimen
                    className="text-hero"
                    sample="Where effort becomes Understanding."
                    usage="The home page hero headline only. Lora Regular, 44px → 96px."
                />
                <TypeSpecimen
                    className="text-display"
                    sample="Your teaching & learning tool"
                    usage="Hero and page titles. One per page, at most. Lora Regular, 40px → 64px."
                />
                <TypeSpecimen
                    className="text-heading"
                    sample="Upcoming lessons"
                    usage="Section headings within a page. Lora Regular, 24px → 30px."
                />
                <TypeSpecimen
                    className="text-title font-semibold"
                    sample="Good afternoon, Harrison"
                    usage="The dashboard hero greeting, set in font-semibold. Sits between heading and subheading so it leads without competing with the lesson time. Lora Regular, 20px → 26px."
                />
                <TypeSpecimen
                    className="text-subheading"
                    sample="Workspace details"
                    usage="Card titles, modal titles, sub-section headings. Lora Regular, 18px → 22px."
                />
                <TypeSpecimen
                    className="text-body"
                    sample="Tutors schedule lessons with students and share one live board."
                    usage="Default prose. Pair with text-foreground-second. Poppins Regular, 15px → 17px."
                />
                <TypeSpecimen
                    className="text-small"
                    sample="Last opened 2 hours ago"
                    usage="Dense UI text: inputs, menu items, table cells, tab labels. Poppins Regular, 13px → 14px."
                />
                <TypeSpecimen
                    className="text-caption"
                    sample="Started Tuesday, 16:30"
                    usage="Metadata, button labels, tags, helper text. Poppins Regular, 11px → 12px."
                />
            </div>
        </Block>

        <Block
            title="Families"
            description="Three faces are loaded as @font-face from /public/fonts: Poppins Regular, Poppins Bold (as its own PoppinsBold family) and Lora at four weights (Regular 400, Medium 500, SemiBold 600, Bold 700, one family), plus Geist via next/font as the --font-sans fallback on <html>. On a Lora step, font-medium / font-semibold / font-bold select the real file. Poppins has no weights beyond its two families and there are no italics, so on Poppins text weight utilities and italic only make the browser fake them; reach for font-poppins-bold instead."
        >
            <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                    <Code>font-poppins-bold</Code>
                    <p className="font-poppins-bold text-body text-foreground">
                        Poppins Bold — for weight on body-sized text without a
                        size change, and for codes that need a sans face.
                    </p>
                </div>
                <div className="flex flex-col gap-1">
                    <Code>font-poppins-regular</Code>
                    <p className="font-poppins-regular text-body text-foreground-second">
                        Poppins Regular — the body face, and the default on{" "}
                        <Code>body</Code>.
                    </p>
                </div>
                <div className="flex flex-col gap-1">
                    <Code>font-lora</Code>
                    <p className="font-lora text-body text-foreground">
                        Lora — carried by every heading step, from{" "}
                        <Code>text-hero</Code> down to{" "}
                        <Code>text-subheading</Code>, and by the navbar
                        wordmark. Registered at 400, 500, 600 and 700. The wordmarks in the navbar and sidebar and the dashboard greeting use font-semibold; the home hero headline stays at 400.
                    </p>
                </div>
            </div>
        </Block>

        <Block
            title="Casing"
            description="Every string the user reads is sentence case — first word capitalised, everything after it lower unless it is a proper noun or an acronym. Nothing on the site is fully uppercase."
        >
            <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                    <Caption>Start time</Caption>
                    <p className="text-small text-foreground">
                        Tuesday, 16:30
                    </p>
                </div>
                <Note>
                    This is a copy rule, not a class rule: write the string in
                    sentence case rather than reaching for{" "}
                    <Code>uppercase</Code> or <Code>toUpperCase()</Code>. It
                    covers page and section headings, modal and card titles,
                    the <Code>text-caption text-foreground-third</Code>{" "}
                    micro-labels above fields, buttons, tabs, table headers,
                    tags, toasts and empty states. Several micro-labels are also
                    the <Code>aria-labelledby</Code> target for the group they
                    sit above, so a capped one becomes the accessible name a
                    screen reader spells out letter by letter.
                </Note>
                <Note>
                    Two exemptions, both functional. The capped disclaimer
                    clauses in <Code>data/policies/terms-of-service.json</Code>{" "}
                    stay capped — that is the conventional conspicuousness
                    signal for a warranty or liability clause. Invite codes are
                    minted uppercase in <Code>lib/inviteCode.ts</Code>, so the
                    entry field in <Code>LinkCodeDialog</Code> keeps its{" "}
                    <Code>uppercase</Code> class as input normalisation.
                </Note>
            </div>
        </Block>

        <Block title="Two traps">
            <div className="flex flex-col gap-4">
                <Note tone="warn">
                    The scale lives in the components layer, so a utility-layer{" "}
                    <Code>text-sm</Code> outranks it and silently wins. That is
                    why no shadcn primitive in <Code>components/ui</Code> carries
                    a <Code>text-*</Code> size in its base class string — sizing
                    comes from the scale. Keep it that way when you add one.
                </Note>
                <Note tone="warn">
                    <Code>tailwind-merge</Code> can&apos;t see the scale either:
                    it reads <Code>text-display</Code> as a text{" "}
                    <em>colour</em> and drops whichever of size/colour came
                    first. <Code>lib/utils.ts</Code> registers the six steps as
                    font-size classes to fix that — which is why{" "}
                    <Code>cn()</Code> from that file is the only class merger you
                    should use.
                </Note>
            </div>
        </Block>
    </Section>
);

export default Typography;
