import { redirect } from 'next/navigation';
import { auth } from "@/auth";
import LoginForm from '../_components/login-form';

const LoginPage = async ({ searchParams }: { searchParams: { [key: string]: string | undefined } }
) => {
    const redirectTo = searchParams.redirectTo;

    const session = await auth();
    if (session) redirect('/admin')
    return <LoginForm redirectTo={redirectTo} />
}


export default LoginPage;