import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Icon from "@/components/ui/icon"
import { signOut } from 'next-auth/react';
import { useSession } from "next-auth/react";

const User = () => {
  const session = useSession();
  const iconClasses = "mr-2 text-[20px] bg-foreground/5 rounded-lg p-2"

  if (!session?.data?.user) {
    return null;
  }

  const user = session.data.user;

  function getInitials(name: string | undefined | null): string {
    if (!name) return 'NO';
    const [firstName, lastName] = name.split(' ');
    if (firstName && lastName) {
      return `${firstName.charAt(0).toUpperCase()}${lastName.charAt(0).toUpperCase()}`;
    } else if (firstName) {
      return firstName.slice(0, 2).toUpperCase();
    } else {
      return '';
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.image ?? undefined} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64 py-5 rounded-b-lg" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1 font-sans">
            <p className="text-lg font-medium leading-none">{user.name}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup className="font-sans">
          <DropdownMenuItem>
            <Icon className={iconClasses}>person</Icon>
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Icon className={iconClasses}>settings</Icon>
            Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="font-sans" onClick={() => signOut()}>
          <Icon className={iconClasses}>logout</Icon>
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default User;