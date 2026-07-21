import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type PageMeta = {
  description: string | null;
  setDescription: (d: string | null) => void;
};

const PageMetaContext = createContext<PageMeta>({
  description: null,
  setDescription: () => {},
});

export function PageMetaProvider({ children }: { children: ReactNode }) {
  const [description, setDescription] = useState<string | null>(null);
  return (
    <PageMetaContext.Provider value={{ description, setDescription }}>
      {children}
    </PageMetaContext.Provider>
  );
}

export function usePageMeta() {
  return useContext(PageMetaContext);
}

export function usePageDescription(description: string | null | undefined) {
  const { setDescription } = usePageMeta();
  useEffect(() => {
    setDescription(description ?? null);
    return () => setDescription(null);
  }, [description, setDescription]);
}
