import React from 'react';

import { ThemeProvider, SidebarProvider } from "@/components/layout/theme";

import { auth } from '@/auth';
// Layout Components
import { Layout } from "@/components/layout/index"
import { cookies } from 'next/headers';
import { SessionProvider } from 'next-auth/react';
import { redirect } from 'next/navigation';
import { getRolesByEmail } from '@/actions/user';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const collapsed = cookies().get("react-resizable-panels:collapsed")
    const session = await auth();

    if (!session) redirect('/auth/login');

    const resp = await getRolesByEmail(session.user?.email);

    if (!resp) redirect('/auth/error?error=AccessDenied');

    if (!resp.roles.find(role => role.name == 'Administrator')) redirect('/auth/error?error=AccessDenied');

    const defaultCollapsed = collapsed ? JSON.parse(collapsed.value) : false

    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
        >
            <SidebarProvider isCollapsed={defaultCollapsed}>
                <SessionProvider session={session}>
                    <Layout>{children}</Layout>
                </SessionProvider>
            </SidebarProvider>
        </ThemeProvider>
    );
}
