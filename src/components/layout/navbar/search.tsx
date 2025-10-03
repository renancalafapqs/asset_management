import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/icon";

export function Search() {
    return (
        <div className="flex w-full items-center space-x-2">
            <Input type="search" name="search_global" placeholder="Pesquisar..." />
            <Button type="submit" variant="ghost" size="icon" className="px-2">
                <Icon className="text-[18px]">search</Icon>
            </Button>
        </div>
    )
}
