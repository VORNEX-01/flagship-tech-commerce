import { createContext } from "react"
import type { Language } from "./i18n"
export type LanguageContextValue = { language: Language; t: (key: string) => string }
export const LanguageContext = createContext<LanguageContextValue | null>(null)
