import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { INITIAL_APPS } from '@/config/apps';
import { WindowInstance, WindowConfig, Position, Size } from './types';

interface WindowsState {
  windows: Record<string, WindowInstance>;
  activeWindowId: string | null;
  maxZIndex: number;

  openWindow: (appId: string, config?: Partial<WindowConfig>) => void; 
  closeWindow: (windowId: string) => void;
  minimizeWindow: (windowId: string) => void;
  maximizeWindow: (windowId: string) => void;
  restoreWindow: (windowId: string) => void;
  focusWindow: (windowId: string) => void;
  updateWindowPosition: (windowId: string, position: Position) => void;
  updateWindowSize: (windowId: string, size: Size) => void;
}

const DEFAULT_WINDOW_SIZE: Size = { width: 800, height: 600 };
const DEFAULT_WINDOW_POS: Position = { x: 100, y: 100 };

export const useWindowsStore = create<WindowsState>()(
  immer((set, get) => ({
    windows: {},
    activeWindowId: null,
    maxZIndex: 0,
    openWindow: (appId, config) => {
      const appConfig = INITIAL_APPS.find((app) => app.id === appId);
      const mergedConfig = {
        ...appConfig?.defaultWindowConfig,
        ...config,
      };
      const now = Date.now();
      const id = `${appId}-${now}`;
      const newWindow: WindowInstance = {
        id,
        appId,
        title: mergedConfig.title || appConfig?.title || 'New Window',
        icon: mergedConfig.icon,
        position: mergedConfig.initialPosition || DEFAULT_WINDOW_POS,
        size: mergedConfig.initialSize || DEFAULT_WINDOW_SIZE,
        state: 'normal',
        zIndex: get().maxZIndex + 1,
        openedAt: now,
        isFocused: true,
        isMinimized: false,
        isMaximized: false,
        minSize: mergedConfig.minSize,
        maxSize: mergedConfig.maxSize,
      } as WindowInstance;
      set((state) => {
        Object.values(state.windows).forEach((win) => {
          win.isFocused = false;
        });
        state.windows[id] = newWindow;
        state.activeWindowId = id;
        state.maxZIndex = newWindow.zIndex;
      });
    },
    closeWindow: (windowId) => {
      set((state) => {
        delete state.windows[windowId];
        if (state.activeWindowId === windowId) {
          state.activeWindowId = null;
        }
      });
    },
    minimizeWindow: (windowId) => {
      set((state) => {
        const win = state.windows[windowId];
        if (win) {
          win.state = 'minimized';
          win.isMinimized = true;
          win.isMaximized = false;
          win.isFocused = false;
          if (state.activeWindowId === windowId) {
            state.activeWindowId = null;
          }
        }
      });
    },
    maximizeWindow: (windowId) => {
      set((state) => {
        const win = state.windows[windowId];
        if (win) {
          Object.values(state.windows).forEach((w) => {
            w.isFocused = w.id === windowId;
          });
          win.prevPosition = win.position;
          win.prevSize = win.size;
          win.position = { x: 0, y: 0 };
          win.size = { width: window.innerWidth, height: window.innerHeight };
          win.state = 'maximized';
          win.isMaximized = true;
          win.isMinimized = false;
          win.isFocused = true;
          state.activeWindowId = windowId;
          state.maxZIndex += 1;
          win.zIndex = state.maxZIndex;
        }
      });
    },
    restoreWindow: (windowId) => {
      set((state) => {
        const win = state.windows[windowId];
        if (win) {
          Object.values(state.windows).forEach((w) => {
            w.isFocused = w.id === windowId;
          });
          win.position = win.prevPosition || win.position;
          win.size = win.prevSize || win.size;
          win.state = 'normal';
          win.isMaximized = false;
          win.isMinimized = false;
          win.isFocused = true;
          state.activeWindowId = windowId;
          state.maxZIndex += 1;
          win.zIndex = state.maxZIndex;
        }
      });
    },
    focusWindow: (windowId) => {
      set((state) => {
        const win = state.windows[windowId];
        if (win) {
          Object.values(state.windows).forEach((w) => {
            w.isFocused = w.id === windowId;
          });
          state.activeWindowId = windowId;
          state.maxZIndex += 1;
          win.zIndex = state.maxZIndex;
        }
      });
    },
    updateWindowPosition: (windowId, position) => {
      set((state) => {
        const win = state.windows[windowId];
        if (win) {
          win.position = position;
        }
      });
    },
    updateWindowSize: (windowId, size) => {
      set((state) => {
        const win = state.windows[windowId];
        if (win) {
          win.size = size;
        }
      });
    },
  }))
);