"use client";

import React from "react";


type LocaleContextType = {
  selectedBuilding: string | null;
  setSelectedBuilding: React.Dispatch<React.SetStateAction<string | null>>;
};

export const LocaleContext = React.createContext<LocaleContextType | undefined>(
  undefined
);

export const useLocaleContext = () => {
  const context = React.useContext(LocaleContext);
  if (!context) {
    throw new Error(
      "useLocaleContext deve ser usado dentro de um LocaleProvider"
    );
  }
  return context;
};

type LocaleProviderProps = {
  children: React.ReactNode;
};

export const LocaleContextProvider: React.FC<LocaleProviderProps> = ({
  children,
}) => {
  const [buildingId, setBuilding] = React.useState<string | null>(null);

  return (
    <LocaleContext.Provider value={{ selectedBuilding: buildingId, setSelectedBuilding: setBuilding }}>
      {children}
    </LocaleContext.Provider>
  );
};

export default LocaleContextProvider; // Adicionando a exportação padrão para o LocaleContextProvider
