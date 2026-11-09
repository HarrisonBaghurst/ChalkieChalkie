"use client";

import { ReactNode } from "react";
import { CONNECTIONS_TABLE_COLUMNS } from "@/lib/connectionsTableColumns";
import { LinkRole, LinkSummary } from "@/types/linkTypes";
import DataTable from "../DataTable";
import ConnectionRow from "./ConnectionRow";

type ConnectionsTableProps = {
    links: LinkSummary[];
    role: LinkRole;
    onRemove: (linkId: string) => void;
    onToggleActive?: (linkId: string, active: boolean) => void;
    toolbar?: ReactNode;
};

const ConnectionsTable = ({
    links,
    role,
    onRemove,
    onToggleActive,
    toolbar,
}: ConnectionsTableProps) => {
    const emptyLabel =
        role === "tutor"
            ? "No students yet. Share a code or enter one from a student."
            : "No tutors yet. Share a code or enter one from a tutor.";

    return (
        <DataTable
            columns={CONNECTIONS_TABLE_COLUMNS}
            empty={emptyLabel}
            toolbar={toolbar}
        >
            {links.map((link) => (
                <ConnectionRow
                    key={link.linkId}
                    link={link}
                    onRemove={onRemove}
                    onToggleActive={onToggleActive}
                />
            ))}
        </DataTable>
    );
};

export default ConnectionsTable;
