"use client";

import { ReactNode, createContext, useContext } from "react";

const UsualTimesContext = createContext<string[]>([]);

export const UsualTimesProvider = ({
    value,
    children,
}: {
    value: string[];
    children: ReactNode;
}) => (
    <UsualTimesContext.Provider value={value}>
        {children}
    </UsualTimesContext.Provider>
);

export const useUsualTimes = () => useContext(UsualTimesContext);
