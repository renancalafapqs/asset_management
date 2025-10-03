// SidebarFooter.tsx
import { fontChakra } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import React from "react";



interface SidebarFooterProps {
    hidden: boolean;
}

const SidebarFooter: React.FC<SidebarFooterProps> = ({ hidden }) => {
    return (
        <div className={cn(hidden ? 'hidden': 'flex', "w-full items-center justify-center mt-5")}>
            <span className={cn(fontChakra.className, "text-[12px]")}>Copyright 2024 - TI - Alpek Polyester</span>
        </div>
    );
};

export default SidebarFooter;

