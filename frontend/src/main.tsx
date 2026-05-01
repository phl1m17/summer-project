import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"

const updateTrees = () => {
  const scroll = window.scrollY
  const maxScroll = Math.max(document.body.scrollHeight - window.innerHeight, 1)
  const progress = Math.min(scroll / maxScroll, 1)

  const rightOffset = Math.min(-480 + progress * 40, -420)
  const leftOffset = Math.min(-380 + progress * 8, -330)

  document.documentElement.style.setProperty("--tree-right", `${rightOffset}px`)
  document.documentElement.style.setProperty("--tree-left", `${leftOffset}px`)
}

document.documentElement.style.setProperty("--tree-right", "-480px")
document.documentElement.style.setProperty("--tree-left", "-380px")

let resizeTimer: ReturnType<typeof setTimeout>
const observer = new ResizeObserver(() => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => {
    updateTrees()
  }, 800)
})

observer.observe(document.body)

window.addEventListener("scroll", updateTrees, { passive: true })

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
