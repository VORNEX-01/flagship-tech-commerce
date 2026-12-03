import { LoaderCircle } from "lucide-react"
import "./LoadingState.css"

export default function LoadingState({ label = "Loading", compact = false }: { label?: string; compact?: boolean }) {
  return <div className={compact ? "loading-state is-compact" : "loading-state"} role="status" aria-live="polite">
    <span className="loading-orbit"><i/><i/><i/></span>
    <span className="loading-label">{label}</span>
    <span className="loading-track"><i/></span>
    <span className="sr-only"><LoaderCircle size={1}/></span>
  </div>
}
