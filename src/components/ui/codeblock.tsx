"use client"

import { useToast } from "@/components/ui/use-toast"
import { Button } from './button';
import { cn } from "@/lib/utils";

interface CodeblockProps {
    text: string;
    className?: string;
}

function Codeblock({ text, className }: CodeblockProps) {
    const { toast } = useToast()

    const copyToClipboard = () => {
        navigator.clipboard.writeText(text)
            .then(() => {
                toast({
                    title: 'Texto copiado',
                    variant: 'success',
                })
            })
            .catch(() => {
                toast({
                    title: 'Não foi possível copiar o texto.',
                    variant: 'destructive',
                })
            });
    };

    return (
        <Button variant="ghost" onClick={copyToClipboard} className={cn(className, "py-6 w-full")}>
                <p className="text-[15px]">{text}</p>
        </Button>
    );
}

export default Codeblock;