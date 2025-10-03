import { Button } from '@/components/ui/button';
import { Search } from './search';
import User from "./user";
import Icon from '@/components/ui/icon';
import { useSidebarContext } from '../theme';
import ThemeSwitch from './theme-switch';

const Navbar = () => {
  const { isCollapsed, toggleCollapsed } = useSidebarContext();

  return (
    <header className="relative w-full z-10">
      <div className="flex h-16 items-center px-4">
        <Button variant="ghost" size="sm" className="hover:bg-background:shadow-sm" onClick={toggleCollapsed}>
          <Icon>{isCollapsed ? 'menu' : 'menu_open'}</Icon>
        </Button>
        <div className="ml-auto w-10/12 lg:w-5/12 flex items-center space-x-4">
          <Search />
          <User />
          <ThemeSwitch />
        </div>
      </div>
    </header>
  );
}

export default Navbar;