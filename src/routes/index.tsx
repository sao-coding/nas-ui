import { createFileRoute } from "@tanstack/react-router";
import { Dock, DockIcon } from "@/components/ui/dock";

import Desktop from "@/components/desktop/desktop";
import Taskbar from "@/components/desktop/taskbar";
import { IconHome, IconSearch, IconSettings } from "@tabler/icons-react";
import { useWindowsStore } from "@/store/windows.store";
import Header from "@/components/desktop/header";

export const Route = createFileRoute("/")({ component: App });

function App() {
  const { openWindow } = useWindowsStore();

  return (
    <div className="h-screen">
      <Desktop>
        <Header />
        <Taskbar />
      </Desktop>
    </div>
  );
}