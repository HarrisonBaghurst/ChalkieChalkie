import DashboardClient from "@/components/dashboard/DashboardClient";
import { EntitlementsState } from "@/hooks/useEntitlements";
import { UserRole } from "@/types/userTypes";
import { auth } from "@clerk/nextjs/server";
import { grantedPlanForUser } from "@/lib/serverPlan";
import { resolveEntitlementsState } from "@/lib/serverEntitlementsState";
import { getUserRole } from "@/lib/serverRole";
import { PlanId } from "@/types/planTypes";
import { readSidebarCookie } from "@/lib/serverSidebarCookie";
import { readTableDensityCookie } from "@/lib/serverTableDensityCookie";
import { loadDashboardTestData } from "@/lib/dashboardTestData";

const resolveRole = async (): Promise<UserRole | undefined> => {
    const { userId } = await auth();
    if (!userId) return undefined;
    try {
        return await getUserRole(userId);
    } catch (err) {
        console.error("[dashboard] failed to resolve user role", err);
        return undefined;
    }
};

const resolvePlan = async (): Promise<EntitlementsState> => {
    const { userId } = await auth();
    if (!userId)
        return { entitlements: null, usage: null, linkedStudents: null };
    return resolveEntitlementsState(userId);
};

const resolvePlanId = async (): Promise<PlanId | null> => {
    const { userId } = await auth();
    if (!userId) return null;
    return grantedPlanForUser(userId);
};

const page = async () => {
    const role = await resolveRole();
    const plan = await resolvePlan();
    const planId = await resolvePlanId();
    const sidebarCollapsed = await readSidebarCookie();
    const tableDensity = await readTableDensityCookie();
    const testData = await loadDashboardTestData("dashboard");

    return (
        <DashboardClient
            role={role}
            plan={plan}
            planId={planId}
            sidebarCollapsed={sidebarCollapsed}
            tableDensity={tableDensity}
            testData={testData}
        />
    );
};

export default page;
