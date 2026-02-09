import React from "react";
import { Dock, DockIcon } from "@/components/ui/dock";
import { INITIAL_APPS } from "@/config/apps";
import { useWindowsStore } from "@/store/windows.store";
import { IconSquareRounded } from "@tabler/icons-react";

const Taskbar: React.FC = () => {
  const {
    openWindow,
    windows,
    activeWindowId,
    focusWindow,
    minimizeWindow,
    restoreWindow,
  } = useWindowsStore();

  // 保持工作列順序為視窗最初開啟的順序，而非 z-index
  const windowList = Object.values(windows).sort(
    (a, b) => (a.openedAt ?? 0) - (b.openedAt ?? 0)
  );

  const handleWindowClick = (id: string, isMinimized: boolean, isFocused: boolean) => {
    if (isMinimized) {
      restoreWindow(id);
      return;
    }
    if (isFocused) {
      minimizeWindow(id);
      return;
    }
    focusWindow(id);
  };

  return (
    <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 z-999">
      <Dock className="pointer-events-auto mt-4">
        {INITIAL_APPS.map((app) => (
          <DockIcon
            key={app.id}
            onClick={() => openWindow(app.id)}
            title={app.title}
          >
            <app.icon />
          </DockIcon>
        ))}

        {windowList.length > 0 && <div className="mx-2 h-8 w-px bg-border" />}

        {windowList.map((win) => {
          const app = INITIAL_APPS.find((a) => a.id === win.appId);
          const IconComp = app?.icon ?? IconSquareRounded;
          const isActive = win.isFocused && !win.isMinimized;
          return (
            <DockIcon
              key={win.id}
              onClick={() => handleWindowClick(win.id, win.isMinimized, win.isFocused)}
              title={win.title}
            >
              <div className="relative grid place-items-center">
                <IconComp />
                {win.isMinimized && (
                  <span className="absolute -bottom-1 h-1 w-2 rounded-full bg-muted-foreground" />
                )}
                {!win.isMinimized && isActive && (
                  <span className="absolute -bottom-1 h-1 w-4 rounded-full bg-primary" />
                )}
                {!win.isMinimized && !isActive && (
                  <span className="absolute -bottom-1 h-1 w-2 rounded-full bg-primary/60" />
                )}
              </div>
            </DockIcon>
          );
        })}
      </Dock>
    </div>
  );
};

export default Taskbar;
