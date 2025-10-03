'use client'

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useTheme } from "next-themes";

interface LogoProps {
    width: number;
    height: number;
}

const Logo = ({ width, height }: LogoProps) => {
    const [mounted, setMounted] = useState(false)
    const { theme } = useTheme()

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) {
        return null
    }

    const logoSrc = theme === 'light' ? '/brand/alpekwh.svg' : '/brand/alpekdk.svg'

    return (
        <div className="flex items-center justify-start px-1">
            <Image
                src={logoSrc}
                width={width}
                height={height}
                alt="Logo"
                className='border-1 rounded-lg border-slate-600 p-1 mr-0'
            />
        </div>
    );
};

export default Logo;