import AddForm from "../_components/add-form";
import { siteConfig } from "@/lib";

export default async function RoleAddPage() {
	const sidebarGroups = siteConfig.sidebarGroups;
	return (
		<div className="justify-center w-2/3 mx-auto">
			<AddForm sidebarGroups={sidebarGroups} />
		</div>
	);
}
