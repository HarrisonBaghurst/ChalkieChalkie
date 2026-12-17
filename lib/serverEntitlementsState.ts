import "server-only";
import { reportError } from "@/lib/errorResponse";
import { countActiveStudentLinks } from "@/lib/links";
import { entitlementsForUser, getUserPlan } from "@/lib/serverPlan";
import { readUsage, usagePeriod } from "@/lib/usage";
import type { EntitlementsState } from "@/hooks/useEntitlements";

const resolveLinkedStudents = async (
    userId: string,
): Promise<number | null> => {
    try {
        return await countActiveStudentLinks(userId);
    } catch (err) {
        await reportError("dashboard:linked-students", err, undefined, userId);
        return null;
    }
};

export const resolveEntitlementsState = async (
    userId: string,
): Promise<EntitlementsState> => {
    const [entitlements, userPlan] = await Promise.all([
        entitlementsForUser(userId),
        getUserPlan(userId),
    ]);

    const [usage, linkedStudents] = await Promise.all([
        usagePeriod(userId, userPlan).then((period) =>
            readUsage(userId, period),
        ),
        entitlements ? resolveLinkedStudents(userId) : null,
    ]);

    return { entitlements, usage, linkedStudents };
};
