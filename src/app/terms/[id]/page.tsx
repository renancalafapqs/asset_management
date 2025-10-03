import { redirect } from "next/navigation";
import { getTermPrintById } from "@/lib/services/term";
import { LoanDocument } from "@/components/documents/loan";
import { GiveBackDocument } from "@/components/documents/giveback";
import { auth } from "@/auth";

const TermPage = async ({
  params,
  searchParams,
}: {
  params: { id: string }
  searchParams: { [key: string]: string | string[] | undefined }
}) => {
  const token = searchParams.token;

  if (!token) { redirect("/auth/error?Error=AccessDenied") }

  const session = await auth();

  if (!session?.user) { redirect("/auth/login?redirectTo=/terms/" + params.id + "?token=" + token) }

  const data = await getTermPrintById(params.id);

  if (!data || data.token !== token) { redirect("/auth/error?error=AccessDenied") }

  return data.operation == 'LOAN' ? <LoanDocument term={data} session={session} /> : <GiveBackDocument term={data} session={session} />;
}

export default TermPage;