import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import Icon from "@/components/ui/icon";


const ThemeSwitch = () => {
    const [mounted, setMounted] = useState(false)
    const { theme, setTheme } = useTheme()

    // useEffect only runs on the client, so now we can safely show the UI
    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) {
        return null
    }

    const toggleTheme = () => {
        setTheme(theme === 'light' ? 'dark' : 'light')
    }

    const themeIcon = () => {
        switch (theme) {
            case 'light':
                return 'light_mode'
            case 'dark':
                return 'dark_mode'
            default:
                return 'light_mode'
        }
    }

    return (
        <div className="flex items-center space-x-4">
            <Switch onClick={toggleTheme} id="theme-mode" />
            <Icon>{themeIcon()}</Icon>
        </div>
    )
}

export default ThemeSwitch;