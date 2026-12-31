"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import ToolbarReveal from "./ToolbarReveal";
import { TOOLBAR_CONTROL_HEIGHT } from "./toolbarControl";

type ClearFiltersButtonProps = {
    visible: boolean;
    onClear: () => void;
};

const ClearFiltersButton = ({ visible, onClear }: ClearFiltersButtonProps) => (
    <ToolbarReveal visible={visible}>
        <Button
            variant="outline"
            onClick={onClear}
            className={cn("px-5 py-2 text-small", TOOLBAR_CONTROL_HEIGHT)}
        >
            Clear filters
        </Button>
    </ToolbarReveal>
);

export default ClearFiltersButton;
