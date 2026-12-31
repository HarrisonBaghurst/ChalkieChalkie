import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import CalendarClient from "@/components/dashboard/calendar/CalendarClient";
import { EntitlementsState } from "@/hooks/useEntitlements";
import { resolveEntitlementsState } from "@/lib/serverEntitlementsState";
import { getUserRole } from "@/lib/serverRole";
import { readSidebarCookie } from "@/lib/serverSidebarCookie";
import { readTableDensityCookie } from "@/lib/serverTableDensityCookie";
import { loadDashboardTestData } from "@/lib/dashboardTestData";
import { UserRole } from "@/types/userTypes";

const resolveRole = async (): Promise<UserRole | undefined> => {
    const { userId } = await auth();
    if (!userId) return undefined;
    try {
        return await getUserRole(userId);
    } catch (err) {
        console.error("[dashboard/calendar] failed to resolve user role", err);
        return undefined;
    }
};

const resolvePlan = async (): Promise<EntitlementsState> => {
    const { userId } = await auth();
    if (!userId)
        return { entitlements: null, usage: null, linkedStudents: null };
    return resolveEntitlementsState(userId);
};

const page = async () => {
    const role = await resolveRole();
    if (role === "admin") redirect("/dashboard");
    const plan = await resolvePlan();
    const sidebarCollapsed = await readSidebarCookie();
    const tableDensity = await readTableDensityCookie();
    const testData = await loadDashboardTestData("dashboard/calendar");

    return (
        <CalendarClient
            role={role}
            plan={plan}
            sidebarCollapsed={sidebarCollapsed}
            tableDensity={tableDensity}
            testData={testData}
        />
    );
};

export default page;
