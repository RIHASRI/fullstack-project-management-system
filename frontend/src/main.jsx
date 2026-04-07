import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { Toaster } from "react-hot-toast"
import App from "./App"
import { AppProvider } from "./context/AppContext"
import "./index.css"

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 2800,
            className:
              "!rounded-xl !border !border-white/30 !bg-white/90 !text-slate-800 !shadow-xl !backdrop-blur-md dark:!border-slate-700/70 dark:!bg-slate-900/90 dark:!text-slate-100",
            success: { iconTheme: { primary: "#16a34a", secondary: "#ecfdf5" } },
            error: { iconTheme: { primary: "#dc2626", secondary: "#fef2f2" } },
          }}
        />
      </AppProvider>
    </BrowserRouter>
  </StrictMode>,
)
