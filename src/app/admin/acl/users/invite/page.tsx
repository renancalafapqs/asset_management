import { getAllPartialInfo } from "@/lib/services/role";
import InviteForm from "../_components/invite-form";

export default async function InviteUserPage() {
	const allRoles = await getAllPartialInfo();

	return (
		<div className="justify-center w-2/3 mx-auto">
			<InviteForm roles={allRoles} />
		</div>
	);
}
