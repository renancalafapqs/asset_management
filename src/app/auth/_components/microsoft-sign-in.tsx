import React from "react"
import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Icons } from "@/components/ui/icons"

export function MicrosoftSignIn({  redirectTo }: { redirectTo: string | undefined }
) {
    return (
        <form
            action={async () => await signIn('microsoft-entra-id', { callbackUrl: redirectTo })}
        >
            <Button
                variant="ghost"
                type="submit"
                className="py-7">
                <Icons.microsoft className="h-32 w-32" />
            </Button>
        </form>
    )
} 