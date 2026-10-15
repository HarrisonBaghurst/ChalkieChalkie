import { UNNAMED_USER } from "@/lib/userColour";
import { cn } from "@/lib/utils";

export const UserPill = ({
    colour,
    name,
    className,
}: {
    colour: string;
    name: string;
    className?: string;
}) => (
    <div
        className={cn(
            "flex items-center px-2.5 py-1 rounded-full whitespace-nowrap",
            className,
        )}
        style={{ backgroundColor: colour }}
    >
        <span className="text-caption font-poppins-bold text-brand-foreground">
            {name || UNNAMED_USER}
        </span>
    </div>
);

const RemoteCursor = ({ colour, name }: { colour: string; name: string }) => (
    <>
        <span
            style={{
                display: "block",
                width: 24,
                height: 24,
                WebkitMask:
                    "url(/icons/mouse-pointer-2.svg) center/contain no-repeat",
                mask: "url(/icons/mouse-pointer-2.svg) center/contain no-repeat",
                backgroundColor: colour,
            }}
        />
        <UserPill
            colour={colour}
            name={name}
            className="absolute left-4 top-4"
        />
    </>
);

export default RemoteCursor;
