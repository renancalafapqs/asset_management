// SidebarLogo.tsx
import Logo from "../logo";
import { useSidebarContext } from "../theme";

const SidebarLogo = () => {
    const { isCollapsed } = useSidebarContext();
    const size = isCollapsed ? 80 : 180;

    return (
        <div className="flex flex-row justify-center items-center py-4">
            <Logo width={size} height={size} />
        </div>
    );
};

export default SidebarLogo;
