import React, { useMemo } from "react";
import { INITIAL_APPS } from "@/config/apps";
import { useWindowsStore } from "@/store/windows.store";
import WindowShell from "./window";

const Desktop = ({ children }: { children: React.ReactNode }) => {
  const windows = useWindowsStore((state) => state.windows);

  const orderedWindows = useMemo(
    () => Object.values(windows).sort((a, b) => a.zIndex - b.zIndex),
    [windows]
  );

  React.useEffect(() => {
    console.log("Desktop rendered with windows:", windows);
  }, [windows]);

  return (
    <div className="w-full h-full bg-desktop bg-cover bg-center relative overflow-hidden">
      {orderedWindows.map((win) => {
        const app = INITIAL_APPS.find((a) => a.id === win.appId);
        return (
          <WindowShell
            key={win.id}
            instance={win}
            AppComponent={app?.component}
          />
        );
      })}
      {children}
    </div>
  );
};

export default Desktop;