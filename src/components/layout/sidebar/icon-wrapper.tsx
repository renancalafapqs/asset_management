import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface IconWrapperProps {
  children: ReactNode;
  className?: string;
}

const IconWrapper: React.FC<IconWrapperProps> = ({ children, className }) => (
  <div className={cn(className, "border-1 border-foreground rounded-lg flex items-center p-2 justify-center w-12 h-12")}>
    {children}
  </div>
);

export default IconWrapper;
