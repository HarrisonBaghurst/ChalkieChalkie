import { toast } from "sonner";
import { responseDenialCopy } from "@/lib/planDenialCopy";

export const requestWorkspaceDelete = async (
    workspaceId: string,
): Promise<boolean> => {
    try {
        const res = await fetch(
            `${process.env.NEXT_PUBLIC_APP_URL}/api/workspaces/${workspaceId}`,
            { method: "DELETE" },
        );

        if (!res.ok) {
            const denial = await responseDenialCopy(res);
            toast.error(denial?.title ?? "Failed to delete workspace.", {
                description: denial?.description ?? "Please try again.",
            });
            return false;
        }

        toast.success("Workspace deleted.");
        return true;
    } catch (err) {
        console.error(err);
        toast.error("Something went wrong.");
        return false;
    }
};
