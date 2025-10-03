'use client'

import { motion } from "framer-motion";

// React
import React from "react";

// Components Child
import SidebarMenu from "./menu";
import SidebarFooter from "./footer";
import SidebarLogo from "./logo";

// Settings
import { siteConfig } from "@/lib/config";
import { SidebarGroup } from "@/lib/types";
import { useSidebarContext } from "../theme";


const Sidebar = () => {

    const { isCollapsed } = useSidebarContext();

    const sidebarVariants = {
        collapsed: { width: "80px", paddingRight: "0px",  transition: { duration: 0.5, ease: "easeInOut" } },
        expanded: { width: "300px", paddingRight: "10px", transition: { duration: 0.5, ease: "easeInOut" } },
    };


    return (
        <motion.aside
            className="flex flex-col gap-2 py-5 min-h-full overflow-y-auto"
            variants={sidebarVariants}
            initial={isCollapsed ? "collapsed" : "expanded"}
            animate={isCollapsed ? "collapsed" : "expanded"}
        >
            <SidebarLogo />
            {siteConfig.sidebarGroups.map((group: SidebarGroup, index: number) => {
                return (
                    <SidebarMenu key={index} label={group.label} items={group.items} />
                )
            })}
            <SidebarFooter hidden={isCollapsed} />
        </motion.aside>
    );
};

export default Sidebar;
