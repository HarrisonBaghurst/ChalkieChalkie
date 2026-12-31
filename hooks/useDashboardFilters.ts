"use client";

import { useSyncExternalStore } from "react";
import {
    DashboardFilterState,
    EMPTY_DASHBOARD_FILTERS,
} from "@/lib/dashboardFilters";

const STORAGE_KEY = "dashboard-filters";

const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedFilters: DashboardFilterState = EMPTY_DASHBOARD_FILTERS;

const parse = (raw: string): DashboardFilterState => {
    try {
        const parsed = JSON.parse(raw);
        return {
            search: typeof parsed?.search === "string" ? parsed.search : "",
            collaboratorIds: Array.isArray(parsed?.collaboratorIds)
                ? parsed.collaboratorIds.filter(
                      (id: unknown): id is string => typeof id === "string",
                  )
                : [],
        };
    } catch {
        return EMPTY_DASHBOARD_FILTERS;
    }
};

const readRaw = (): string | null => {
    try {
        return window.sessionStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
};

const getSnapshot = (): DashboardFilterState => {
    const raw = readRaw();
    if (raw !== cachedRaw) {
        cachedRaw = raw;
        cachedFilters = raw ? parse(raw) : EMPTY_DASHBOARD_FILTERS;
    }
    return cachedFilters;
};

const getServerSnapshot = (): DashboardFilterState => EMPTY_DASHBOARD_FILTERS;

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

const write = (filters: DashboardFilterState) => {
    const raw = JSON.stringify(filters);
    try {
        window.sessionStorage.setItem(STORAGE_KEY, raw);
        cachedRaw = raw;
    } catch {
        cachedRaw = null;
    }
    cachedFilters = filters;
    listeners.forEach((listener) => listener());
};

export const useDashboardFilters = () => {
    const filters = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot,
    );

    const setFilters = (
        next:
            | DashboardFilterState
            | ((prev: DashboardFilterState) => DashboardFilterState),
    ) => {
        write(typeof next === "function" ? next(getSnapshot()) : next);
    };

    return [filters, setFilters] as const;
};
