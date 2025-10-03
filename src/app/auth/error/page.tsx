"use client"
import { useSearchParams } from "next/navigation"
import { Suspense } from "react"

enum Error {
    Configuration = "Configuration",
    AccessDenied = "AccessDenied",
    Default = "Default",
    Verification = "Verification",
    Signed = "Signed",
}

const errorMap = {
    [Error.Configuration]: (
        <>
            <h1 className="text-lg font-semibold tracking-tight">
                Erro de Configuração
            </h1>
            <p>
                Desculpe, ocorreu um erro interno. Por favor, entre em contato com o suporte técnico. Informe este código:{" "}
                <code className="text-xs bg-slate-100 p-1 rounded-sm">Configuration</code>
            </p>
        </>
    ),
    [Error.AccessDenied]: (
        <>
            <h1 className="text-lg font-semibold tracking-tight">
                Acesso Negado
            </h1>
            <p>
                Acesso negado. Você não tem permissão para acessar esta aplicação/página.{" "}
            </p>
        </>
    ),
    [Error.Default]: (
        <>
            <h1 className="text-lg font-semibold tracking-tight">
                Erro Desconhecido
            </h1>
            <p>
                Ops! Algo deu errado. Por favor, tente novamente mais tarde.
            </p>
        </>
    ),
    [Error.Verification]: (
        <>
            <h1 className="text-lg font-semibold tracking-tight">
                Sessão Expirada
            </h1>
            <p>
                Sua sessão expirou. Por favor, faça login novamente para continuar.
            </p>
        </>
    ),
    [Error.Signed]: (
        <>
            <h1 className="text-lg font-semibold tracking-tight">
                Termo já assinado ou não encontrado.
            </h1>
            <p>
                Este termo já foi assinado ou não foi encontrado, entre em contato com nosso suporte técnico.
            </p>
        </>
    ),
}
function ErrorMsg() {
    const searchParams = useSearchParams()
    const error = searchParams.get("error") as Error

    return errorMap[error]
}

const AuthErrorPage = () => {
    return (
        <div className="flex flex-col justify-center items-center space-y-2 text-center">
            <Suspense fallback={<p>Please contact us if this error persists.</p>}>
                <ErrorMsg />
            </Suspense>
        </div>

    )
}

export default AuthErrorPage;