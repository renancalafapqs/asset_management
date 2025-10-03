import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface IconProps {
    children: ReactNode;
    className?: string;
}

const Icon: React.FC<IconProps> = ({ children, className }) => (
    <span className={cn(className, "material-symbols-outlined")}>
        {children}
    </span>
);

export default Icon;
