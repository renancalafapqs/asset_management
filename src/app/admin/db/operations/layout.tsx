"use client";

import React from "react";

import {
    Card,
    CardHeader,
    CardContent
} from "@/components/ui/card";

import {
    Tabs,
    TabsList,
    TabsTrigger
} from "@/components/ui/tabs";


import { fontRopa } from "@/lib/fonts";
import { DashboardCustomizeSharp } from "@mui/icons-material";

import Icon from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import { useRouter, usePathname } from "next/navigation";

export default function OperationLayout({
    children,
}: {
    children: React.ReactNode;
}) {

    const router = useRouter();
    const pathname = usePathname();

    const [activeTab, setActiveTab] = React.useState("/admin/db/subscribers");
    const tabClasses = "pb-1 uppercase border-b-2 border-transparent transition-all duration-600 data-[state=active]:shadow-none data-[state=active]:border-primary data-[state=active]:border-b-[3px] rounded-none"

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        router.push(value);
    };

    React.useEffect(() => {
        setActiveTab(pathname);
    }, [pathname])


    return (
        <Card className="rounded-s-xl w-full px-2 border-none shadow-none">
            <CardHeader className="flex justify-between gap-3">
                <div className="flex flex-col">
                    <div className="flex flex-row justify-center lg:justify-between items-center">
                        <div className="lg:flex items-center justify-start px-1 hidden">
                            <DashboardCustomizeSharp className="mr-3 border-y-1 rounded-lg p-2 w-12 h-12"
                            />
                            <div>
                                <p className="dark:text-white text-lg text-black">Painel de Operações</p>
                            </div>
                        </div>

                        <Tabs value={activeTab} onValueChange={handleTabChange}>
                            <TabsList className="bg-transparent gap-3">
                                <TabsTrigger value="/admin/db/operations" className={cn(fontRopa.className, tabClasses)}>
                                    <Icon className="mr-2 text-primary">list</Icon>
                                    Recursos
                                </TabsTrigger>
                                <TabsTrigger value="/admin/db/operations/loan" className={cn(fontRopa.className, tabClasses)}>
                                    <Icon className="mr-2 text-success">add</Icon>
                                    Novo Empréstimo
                                </TabsTrigger>
                                <TabsTrigger value="/admin/db/operations/giveback" className={cn(fontRopa.className, tabClasses)}>
                                    <Icon className="mr-2 text-danger">undo</Icon>
                                    Devolução
                                </TabsTrigger>
                                <TabsTrigger value="/admin/db/operations/shipping" className={cn(fontRopa.className, tabClasses)}>
                                    <Icon className="mr-2 text-warning">local_shipping</Icon>
                                    Transf. Física
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>

                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {children}
            </CardContent>
        </Card>
    )
}

