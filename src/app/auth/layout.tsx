
import { cn } from "@/lib/utils"
import { fontChakra } from "@/lib";

interface AuthLayoutProps {
    children: React.ReactNode;
}

const AuthLayout = ({ children }: AuthLayoutProps) => {
    return (

        <div className="container relative hidden h-screen flex-col bg-background items-center justify-center md:grid lg:max-w-none lg:grid-cols-2 lg:px-0">
            <div className="relative hidden h-full flex-col p-10 text-white lg:flex">
                <div className="absolute inset-0 auth-image" />
                <div className={cn(fontChakra.className, "relative z-20 flex items-center font-bold text-sm")}>
                    {/* <Icons.logo className="mr-3 h-12 w-12 bg-white rounded-xl shadow-sm" />
                    ASSETS MANAGEMENT */}
                </div>
            </div>
            <div className="lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[400px] text-foreground">
                    {children}
                </div>
            </div>
        </div>

    )
}

export default AuthLayout;
