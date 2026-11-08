import { UNNAMED_USER } from "@/lib/userColour";
import { cn } from "@/lib/utils";

export const UserPill = ({
    name,
    className,
}: {
    name: string;
    className?: string;
}) => (
    <div
        className={cn(
            "flex items-center px-2.5 py-1 rounded-full whitespace-nowrap border-2 border-foreground",
            className,
        )}
    >
        <span className="text-caption font-poppins-bold text-foreground">
            {name || UNNAMED_USER}
        </span>
    </div>
);

const RemoteCursor = ({ name }: { name: string }) => (
    <>
        <svg
            aria-hidden
            width={24}
            height={24}
            viewBox="0 0 24 24"
            strokeWidth={2}
            strokeLinejoin="round"
            className="block fill-background stroke-foreground"
        >
            <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" />
        </svg>
        <UserPill name={name} className="absolute left-4 top-4" />
    </>
);

export default RemoteCursor;
