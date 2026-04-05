import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { AiChatPanel } from "./AiChatPanel";

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
      <AiChatPanel />
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        HomeScope — microservices demo · AI-assisted search
      </footer>
    </div>
  );
}
