'use client';

import React from "react";

import { Card, CardContent } from "@/components/ui/card";

const ReportsLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <Card className="rounded-s-xl w-full px-2 border-none shadow-none">
            <CardContent>
                {children}
            </CardContent>
        </Card>
    )
}

export default ReportsLayout