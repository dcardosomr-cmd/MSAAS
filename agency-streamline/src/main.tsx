import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initializeDefaultUsers } from "./lib/initUsers";

// Initialize default users on app start
initializeDefaultUsers();

createRoot(document.getElementById("root")!).render(<App />);
