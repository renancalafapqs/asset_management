import {
  Syne_Mono as FontMono,
  Noto_Sans_JP as FontSans,
  Chakra_Petch,
  Roboto_Slab,
  Signika,
  Ropa_Sans,
  Bungee,
  Raleway,
  Josefin_Sans,
  Inconsolata,
  Alata,
  Khand,
} from "next/font/google";

export const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const fontMono = FontMono({
  subsets: ["latin"],
  style: ["normal"],
  weight: "400",
});

export const fontKhand = Khand({
  subsets: ["latin"],
  variable: "--font-khand",
  weight: "400",
});

export const fontAlata = Alata({
  subsets: ["latin"],
  variable: "--font-alata",
  weight: "400",
});

export const fontRopa = Ropa_Sans({
  subsets: ["latin"],
  variable: "--font-ropa",
  weight: ["400"],
  style: ["normal", "italic"],
});

export const fontSignika = Signika({
  subsets: ["latin"],
  variable: "--font-signika",
  weight: "400",
  style: ["normal"],
});

export const fontRoboto = Roboto_Slab({
  subsets: ["latin"],
  variable: "--font-roboto",
  weight: "400",
  style: ["normal"],
});

export const fontChakra = Chakra_Petch({
  subsets: ["latin"],
  variable: "--font-chakra",
  weight: "400",
});

export const fontBungee = Bungee({
  subsets: ["latin"],
  variable: "--font-bungee",
  weight: "400",
  style: ["normal"],
});

export const fontRaleway = Raleway({
  subsets: ["latin"],
  variable: "--font-raleway",
  weight: "400",
  style: ["normal"],
});

export const fontJosefin = Josefin_Sans({
  subsets: ["latin"],
  variable: "--font-josefin",
  weight: "400",
  style: ["normal"],
});

export const fontIncosolodata = Inconsolata({
  subsets: ["latin"],
  variable: "--font-inconsolata",
  weight: "400",
  style: ["normal"],
});
