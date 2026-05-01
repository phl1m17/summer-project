import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.tsx"

let currentRight = -480
let currentLeft = -380
let targetRight = -480
let targetLeft = -380
let rafId: number

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const animate = () => {
  currentRight = lerp(currentRight, targetRight, 0.08)
  currentLeft = lerp(currentLeft, targetLeft, 0.08)

  document.documentElement.style.setProperty(
    "--tree-right",
    `${currentRight}px`,
  )
  document.documentElement.style.setProperty("--tree-left", `${currentLeft}px`)

  rafId = requestAnimationFrame(animate)
}

const updateTrees = () => {
  const scroll = window.scrollY
  const maxScroll = Math.max(document.body.scrollHeight - window.innerHeight, 1)
  const progress = Math.min(scroll / maxScroll, 1)

  targetRight = Math.min(-480 + progress * 40, -420)
  targetLeft = Math.min(-380 + progress * 8, -330)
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

animate()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
