import React, { useMemo, useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getFullName, UNNAMED_USER } from "@/lib/userColour";
import { userInfo } from "@/types/userTypes";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/UserAvatar";

type WhoStepProps = {
    collaborators: userInfo[];
    friends: userInfo[];
    maxMembers: number | null;
    onChange: (collaborators: userInfo[]) => void;
};

const nameOf = (user: userInfo) => getFullName(user) || UNNAMED_USER;

const PersonRow = ({
    user,
    action,
}: {
    user: userInfo;
    action?: React.ReactNode;
}) => (
    <div className="flex items-center gap-3 p-2">
        <UserAvatar user={user} />
        <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-small text-foreground">
                {nameOf(user)}
            </span>
            {user.email && (
                <span className="truncate text-caption text-foreground-third">
                    {user.email}
                </span>
            )}
        </span>
        {action}
    </div>
);

const WhoStep = ({
    collaborators,
    friends,
    maxMembers,
    onChange,
}: WhoStepProps) => {
    const [query, setQuery] = useState("");

    const [owner, ...others] = collaborators;

    const available = useMemo(
        () => friends.filter((f) => !collaborators.some((c) => c.id === f.id)),
        [friends, collaborators],
    );

    const matches = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return available;
        return available.filter((f) =>
            `${nameOf(f)} ${f.email ?? ""}`.toLowerCase().includes(q),
        );
    }, [available, query]);

    const atCapacity =
        maxMembers !== null && collaborators.length >= maxMembers;

    const add = (user: userInfo) => {
        if (atCapacity) return;
        onChange([...collaborators, user]);
        setQuery("");
    };

    const remove = (user: userInfo) =>
        onChange(collaborators.filter((c) => c.id !== user.id));

    const emptyCopy =
        friends.length === 0
            ? "No linked students yet. Link one from Students."
            : available.length === 0
              ? "All of your students are already in this workspace."
              : "No students match that search.";

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            <div className="flex flex-col gap-2">
                <p className="text-caption text-foreground-third">
                    People · {collaborators.length}
                    {maxMembers !== null && ` / ${maxMembers}`}
                </p>
                <div className="flex flex-col">
                    {owner && <PersonRow user={owner} />}
                    {others.map((person) => (
                        <PersonRow
                            key={person.id}
                            user={person}
                            action={
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => remove(person)}
                                    aria-label={`Remove ${nameOf(person)} from this workspace`}
                                    className="text-foreground-third hover:text-foreground"
                                >
                                    <XIcon />
                                </Button>
                            }
                        />
                    ))}
                </div>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-2 border-t border-foreground-third/15 pt-4">
                <Input
                    variant="control"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search students…"
                    aria-label="Search students"
                    disabled={friends.length === 0}
                />
                {atCapacity && available.length > 0 && (
                    <p className="text-caption text-foreground-third">
                        Your plan allows {maxMembers} people per workspace.
                        Remove someone to add another.
                    </p>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto">
                    {matches.length === 0 ? (
                        <p className="p-4 text-center text-small text-foreground-third">
                            {emptyCopy}
                        </p>
                    ) : (
                        <ul className="flex flex-col">
                            {matches.map((friend) => (
                                <li key={friend.id}>
                                    <button
                                        type="button"
                                        onClick={() => add(friend)}
                                        disabled={atCapacity}
                                        aria-label={`Add ${nameOf(friend)} to this workspace`}
                                        className={cn(
                                            "group/row block w-full radius-control text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                                            atCapacity
                                                ? "cursor-not-allowed opacity-40"
                                                : "cursor-pointer hover:bg-foreground-third/10",
                                        )}
                                    >
                                        <PersonRow
                                            user={friend}
                                            action={
                                                <span className="flex size-7 items-center justify-center text-foreground-third group-hover/row:text-foreground">
                                                    <PlusIcon className="size-4" />
                                                </span>
                                            }
                                        />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WhoStep;
