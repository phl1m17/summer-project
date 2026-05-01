import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"

const updateTrees = () => {
  const scroll = window.scrollY
  const maxScroll = document.body.scrollHeight - window.innerHeight
  const progress = Math.min(scroll / maxScroll, 1)

  const rightOffset = -450 + progress * 70
  const leftOffset = -380 + progress * 20

  document.documentElement.style.setProperty("--tree-right", `${rightOffset}px`)
  document.documentElement.style.setProperty("--tree-left", `${leftOffset}px`)
}

// Set initial values
document.documentElement.style.setProperty("--tree-right", "-450px")
document.documentElement.style.setProperty("--tree-left", "-380px")

window.addEventListener("scroll", updateTrees, { passive: true })

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
