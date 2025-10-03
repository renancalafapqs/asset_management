"use client"

import React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { type ThemeProviderProps } from "next-themes/dist/types";

type SidebarContextType = {
    isCollapsed: boolean;
    toggleCollapsed: () => void;
    collapse: () => void;
    expand: () => void;
};

const SidebarContext = React.createContext<SidebarContextType | undefined>(undefined);

export const useSidebarContext = () => {
    const context = React.useContext(SidebarContext);
    if (!context) {
        throw new Error("useSidebarContext deve ser usado dentro de um SidebarProvider");
    }
    return context;
};

type SidebarProviderProps = {
    children: React.ReactNode;
    isCollapsed?: boolean;
};

export const SidebarProvider: React.FC<SidebarProviderProps> = ({ children, isCollapsed = false }) => {
    const [collapsed, setCollapsed] = React.useState<boolean>(isCollapsed);
 

    const toggleCollapsed = () => {
        setCollapsed((prev) => !prev);
    };

    const collapse = () => {
        setCollapsed(true);
    };

    const expand = () => {
        setCollapsed(false);
    };

    return (
        <SidebarContext.Provider value={{ isCollapsed: collapsed, toggleCollapsed, collapse, expand }}>
            {children}
        </SidebarContext.Provider>
    );
};

type ExtendedThemeProviderProps = ThemeProviderProps;

export const ThemeProvider: React.FC<ExtendedThemeProviderProps> = ({ children, ...props }) => {
    return (
        <NextThemesProvider {...props}>
            {children}
            {/* Adicione aqui o código para usar isCollapsed e toggleCollapsed conforme necessário */}
        </NextThemesProvider>
    );
};
