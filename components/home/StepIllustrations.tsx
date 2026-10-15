import Image from "next/image";
import RemoteCursor from "@/components/RemoteCursor";
import UserAvatar, { AvatarPerson } from "@/components/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ACTIVE_SURFACE } from "@/components/dashboard/cardSurface";
import { getUserColour } from "@/lib/userColour";
import { cn } from "@/lib/utils";

export const TUTOR: AvatarPerson = {
    id: "home-demo-tutor-4",
    firstName: "Harrison",
};

export const STUDENT: AvatarPerson = {
    id: "home-demo-student-0",
    firstName: "Sam",
    lastName: "Taylor",
};

export const TUTOR_COLOUR = getUserColour(TUTOR);
export const STUDENT_COLOUR = getUserColour(STUDENT);

const Cursor = ({
    name,
    colour,
    className,
}: {
    name: string;
    colour: string;
    className: string;
}) => (
    <div className={cn("absolute z-10", className)}>
        <RemoteCursor colour={colour} name={name} />
    </div>
);

const Field = ({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) => (
    <div className="flex flex-col gap-1">
        <span className="text-caption text-foreground-third">{label}</span>
        <div className="control-surface flex items-center gap-2 px-3 py-1.5 text-small">
            {children}
        </div>
    </div>
);

export const ScheduleIllustration = () => (
    <div className="relative w-[80%] -rotate-2">
        <div className="flex flex-col gap-3 p-4 bg-card radius-surface border border-border shadow-2xl">
            <p className="text-small font-poppins-bold">New workspace</p>
            <Field label="Student">
                <UserAvatar user={STUDENT} size="sm" className="size-5" />
                Sam Taylor
            </Field>
            <div className="grid grid-cols-2 gap-2">
                <Field label="Date">Thursday</Field>
                <Field label="Start">16:00</Field>
            </div>
            <Button asChild className="self-end">
                <span>Schedule</span>
            </Button>
        </div>
        <Cursor
            name="Tutor"
            colour={TUTOR_COLOUR}
            className="right-9 bottom-1"
        />
    </div>
);

export const OpenIllustration = () => (
    <div className="relative w-[82%] rotate-1">
        <div
            className={cn(
                ACTIVE_SURFACE,
                "relative flex flex-col gap-4 shadow-2xl",
            )}
        >
            <Image
                src="/icons/external-link.svg"
                alt=""
                width={18}
                height={18}
                className="absolute top-4 right-4"
            />
            <p className="text-caption">Coming up next</p>
            <div className="flex items-start gap-4">
                <UserAvatar user={STUDENT} size="lg" />
                <div className="flex flex-col gap-1">
                    <p className="text-subheading">Today, 16:00</p>
                    <p className="text-small font-poppins-bold text-foreground-second">
                        Algebra fundamentals
                    </p>
                </div>
            </div>
            <div className="flex flex-wrap gap-2">
                <Badge>60 mins</Badge>
                <Badge variant="success">Ready to open</Badge>
            </div>
        </div>
        <Cursor
            name="Tutor"
            colour={TUTOR_COLOUR}
            className="right-12 bottom-6"
        />
    </div>
);

const UPCOMING = [
    { title: "Algebra fundamentals", when: "Today, 16:00", live: true },
    { title: "Quadratic equations", when: "Thursday, 16:00", live: false },
    { title: "Simultaneous equations", when: "8 Oct, 16:00", live: false },
];

export const JoinIllustration = () => (
    <div className="relative w-[82%] -rotate-1">
        <div className="flex flex-col bg-card radius-surface border border-border shadow-2xl overflow-hidden">
            <p className="px-4 py-2.5 text-caption text-foreground-third border-b border-border">
                Upcoming lessons
            </p>
            {UPCOMING.map(({ title, when, live }) => (
                <div
                    key={title}
                    className={cn(
                        "flex items-center gap-3 px-4 py-3 border-b border-border last:border-b-0",
                        live && "bg-card-background-hover",
                    )}
                >
                    <UserAvatar user={TUTOR} size="sm" />
                    <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-small font-poppins-bold">
                            {title}
                        </span>
                        <span className="text-caption text-foreground-third">
                            {when}
                        </span>
                    </div>
                    {live && <Badge variant="success">Live</Badge>}
                </div>
            ))}
        </div>
        <Cursor
            name="Student"
            colour={STUDENT_COLOUR}
            className="left-[48%] top-18"
        />
    </div>
);
