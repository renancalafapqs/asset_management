"use client"

// UI Components
import { buttonVariants } from "@/components/ui/button"
import Icon from "@/components/ui/icon"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import IconWrapper from "./icon-wrapper"

// Utils
import Link from "next/link"
import { cn } from "@/lib/utils"
import { fontSignika } from "@/lib/fonts"
import { usePathname } from "next/navigation"

// Context
import { useSidebarContext } from "@/components/layout/theme"

// Types
import { SidebarGroup } from "@/lib/types"


export default function SidebarMenu({ label, items }: SidebarGroup) {
    const pathname = usePathname();

    const { isCollapsed } = useSidebarContext();

    return (
        <nav className={cn("grid gap-1 mt-4", isCollapsed ? 'justify-center items-center' : 'w-auto')}>
            {isCollapsed ? (
                <div className="flex items-center justify-center py-2 mb-2">
                    <Icon>page_control</Icon>
                </div>
            ) : (
                <div className='flex items-center justify-between bg-primary text-primary-foreground py-2 mb-2 rounded-e-lg'>
                    <Icon className="px-4">atr</Icon>
                    <span className="uppercase text-[10px] font-semibold px-4">{label}</span>
                </div>
            )}
            {items.filter(item => item.showSidebar).map((item, index) =>
                <Tooltip key={index} delayDuration={0}>
                    <TooltipTrigger asChild>
                        <Link
                            href={item.href}
                            key={index}
                            className={cn(
                                buttonVariants({ variant: item.variant, size: "sm" }),
                                "whitespace-nowrap w-full flex items-center justify-start py-7 border-e-[6px] border-transparent hover:border-e-[6px] hover:border-primary/50 rounded-r-md hover:bg-background transition-colors duration-600",
                                pathname.startsWith(item.href) ? 'border-e-[6px] border-primary/50 bg-background' : ''
                            )}
                        >
                            <IconWrapper className={cn(isCollapsed ? 'bg-transparent' : 'bg-foreground/10')}>
                                <Icon className={cn(isCollapsed ? "text-[26px]" : "text-[23px]")}>{item.icon}</Icon>
                            </IconWrapper>
                            <span className={cn("ml-2 uppercase text-[11px]", isCollapsed ? 'hidden' : '')}>{item.label}</span>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent side="right" className={cn(isCollapsed ? "flex items-center gap-1 rounded-e-lg uppercase" : "hidden", fontSignika.className)}>
                        <p className="text-[10px] font-bold">{label}</p>
                        <Icon className="text-[15px]">trending_flat</Icon>
                        {item.label}
                    </TooltipContent>
                </Tooltip>
            )
            }
        </nav >
    )
}