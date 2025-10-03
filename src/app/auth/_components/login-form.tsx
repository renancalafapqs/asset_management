"use client"

import * as React from "react"
import { MicrosoftSignIn } from "./microsoft-sign-in";

const LoginForm = ({ redirectTo }: { redirectTo: string | undefined }) => {
    
    return (
        <div className="flex flex-col justify-center items-center space-y-2 text-center">
            <h1 className="text-lg font-semibold tracking-tight">
                Bem-vindo(a) novamente
            </h1>
            <p className="text-xs text-muted-foreground mt-6">
                Para acessar nossa aplicação é necessário que se autentique utilizando um dos nossos provedores abaixo:
            </p>
            <div className="grid gap-6 pt-10 w-full">
                <MicrosoftSignIn
                    redirectTo={redirectTo}
                />
            </div>
        </div >

    )
}

export default LoginForm;