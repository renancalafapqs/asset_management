"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"

import Icon from "@/components/ui/icon";
import { fontAlata } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import GoogleMaps from "@/components/ui/map";

interface MapDialogProps {
    data: {
        lat: number;
        lng: number;
        title?: string;
    } | undefined;
    isOpen: boolean;
    setOpen: (value: boolean) => void;
}

const MapDialog: React.FC<MapDialogProps> = ({ data, isOpen, setOpen }) => {
    return (
        <Dialog open={isOpen} onOpenChange={setOpen}>
            <DialogContent className="border-none shadow-lg xl:max-w-3xl">
                <DialogHeader>
                    <DialogTitle className="flex flex-row justify-start items-center">
                        <Icon className="h-6 w-6 mr-4">domain</Icon>
                        <span className={cn(fontAlata.className, "text-[24px]")}>Localização</span>
                        <hr className="text-foreground/20 pb-2 mt-3" />
                    </DialogTitle>
                </DialogHeader>
                {data && (
                    <div className="py-10">
                        <GoogleMaps lat={data.lat} lng={data.lng} title={data.title ?? 'Localização'} />
                    </div>
                )}
            </DialogContent>
        </Dialog >
    );

};

export default MapDialog;