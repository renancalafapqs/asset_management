import type { Config } from "tailwindcss";

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
        khand: ["var(--font-khand)"],
        inter: ["var(--font-inter)"],
        alata: ["var(--font-alata)"],
        ropa: ["var(--font-ropa)"],
        signika: ["var(--font-signika)"],
        roboto: ["var(--font-roboto)"],
        chakra: ["var(--font-chakra)"],
        raleway: ["var(--font-raleway)"],
        josefin: ["var(--font-josefin)"],
        lato: ["var(--font-lato)"],
        poppins: ["var(--font-poppins)"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: 'hsl(var(--success))',
        error: 'hsl(var(--error))',
        warning: 'hsl(var(--warning))',
        danger: 'hsl(var(--danger))',
        info: 'hsl(var(--info))',
        ultra_violet: 'hsl(var(--ultra-violet))',
        true_blue: 'hsl(var(--true-blue))',
        robin_egg_blue: 'hsl(var(--robin-egg-blue))',
        antiflash_white: 'hsl(var(--antiflash-white))',
        bright_pink_crayola: 'hsl(var(--bright-pink-crayola))',
        oxford_blue: 'hsl(var(--oxford-blue))',
        penn_blue: 'hsl(var(--penn-blue))',
        royal_blue_traditional: 'hsl(var(--royal-blue-traditional))',
        bice_blue: 'hsl(var(--bice-blue))',
        non_photo_blue: 'hsl(var(--non-photo-blue))',
        green: 'hsl(var(--green))',
        red: 'hsl(var(--red))',
        yellow: 'hsl(var(--yellow))',
        orange: 'hsl(var(--orange))',
        pink: 'hsl(var(--pink))',
        purple: 'hsl(var(--purple))',
        brown: 'hsl(var(--brown))',
        gray: 'hsl(var(--gray))',
        black: 'hsl(var(--black))',
        white: 'hsl(var(--white))',
        lgray: 'hsl(var(--lgray))',
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;

export default config;
