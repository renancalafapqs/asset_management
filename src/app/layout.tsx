
import "@/styles/globals.css";
import "@/styles/icons.css";
import React from "react";
import { Metadata } from "next";
import { siteConfig } from "@/lib/config";
import { fontSans } from "@/lib/fonts";
import { Viewport } from "next";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toaster"

export const viewport: Viewport = {
	themeColor: [
		{ media: "(prefers-color-scheme: light)", color: "white" },
		{ media: "(prefers-color-scheme: dark)", color: "black" },
	],
}

export const metadata: Metadata = {
	title: {
		default: siteConfig.name,
		template: `%s - ${siteConfig.name}`,
	},
	metadataBase: new URL(siteConfig.url),
	keywords: [
		"nextjs",
		"assets",
		"management",
		"shk-am",
		"shkam",
		"shk-am-app",
		"shkamapp",
		"shk-am-admin",
		"shkamadmin",
		"shk-am-admin-app",
		"shark"
	],
	authors: [
		{
			name: "Rogerio Lima",
			url: "http://rogeriolima.io"
		}
	],
	creator: "Rogerio Lima",

	description: siteConfig.description,
	icons: {
		icon: "/favicon.ico",
		shortcut: "/favicon-16x16.png",
		apple: "/apple-touch-icon.png",
	},
};

interface RootLayoutProps {
	children: React.ReactNode;
}


export default function RootLayout({
	children,
}: RootLayoutProps) {

	return (
		<html lang="en" suppressHydrationWarning>
			<head />
			<body
				className={cn(
					"min-h-screen bg-background antialiased",
					fontSans.className
				)}
			>
				<div className="relative flex min-h-screen flex-col bg-background">
					<main className="flex-1">
						{children}
						<Toaster />
					</main>
				</div>
			</body>
		</html>
	);
}
