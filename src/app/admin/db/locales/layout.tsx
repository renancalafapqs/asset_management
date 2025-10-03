'use client'
import React from "react";

import {
	Card,
	CardHeader,
	CardContent
} from "@/components/ui/card";

import { LocationOn } from "@mui/icons-material";

export default function LocalesLayout({
	children,
}: {
	children: React.ReactNode;
}) {

	return (
		<Card className="rounded-s-xl w-full px-2 border-none shadow-none">
			<CardHeader className="flex justify-between gap-3">
				<div className="flex flex-col">
					<div className="flex flex-row justify-center lg:justify-between items-center">
						<div className="lg:flex items-center justify-start px-1 hidden">
							<LocationOn className="mr-3 border-y-1 rounded-lg p-2 w-12 h-12"
							/>
							<div className="flex flex-col justify-start items-start">
								<p className="text-left dark:text-white text-lg text-black">Gerenciamento de Locais</p>
								<p className="text-sm text-muted-foreground">
									Gerencie a localização dos ativos da sua empresa, clicando no prédio, você automaticamente filtra todas as salas.
								</p>
							</div>
						</div>
					</div>
				</div>
			</CardHeader>
			<CardContent>
				{children}
			</CardContent>
		</Card>
	);
}
