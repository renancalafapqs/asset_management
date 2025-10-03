"use client"
import React from "react";

import Navbar from './navbar';
import Sidebar from './sidebar';

import { TooltipProvider } from '@/components/ui/tooltip';

interface LayoutProps {
    children: React.ReactNode,
}

export const Layout = ({ children }: LayoutProps) => {
    return (
        <div className="flex h-screen">
            <TooltipProvider delayDuration={0}>
                <Sidebar />
            </TooltipProvider >
            <div className="flex flex-col flex-1 overflow-hidden">
                <Navbar />
                <div className="overflow-auto w-full h-full">
                    {children}
                </div>
            </div>
        </div >
    )
}
