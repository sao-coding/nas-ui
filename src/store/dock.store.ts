import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { AppConfig, AppState } from './types';

interface InternalAppState extends AppState {
    config: AppConfig;
}

interface DockState {
  apps: Record<string, InternalAppState>;
  pinnedAppIds: string[];

  registerApp: (app: AppConfig) => void;
  pinApp: (appId: string) => void;
  unpinApp: (appId: string) => void;
  setAppRunning: (appId: string, isRunning: boolean) => void;
  updateWindowCount: (appId: string, count: number) => void;
  getVisibleApps: () => InternalAppState[];
}

export const useDockStore = create<DockState>()(
  immer((set, get) => ({
    apps: {},
    pinnedAppIds: [],

    registerApp: (app) => {
      set((state) => {
          if (!state.apps[app.id]) {
              state.apps[app.id] = {
                  config: app,
                  isRunning: false,
                  windowCount: 0,
                  isPinned: false
              };
          }
      });
    },

    pinApp: (appId) => {
        set((state) => {
            if (state.apps[appId] && !state.apps[appId].isPinned) {
                state.apps[appId].isPinned = true;
                state.pinnedAppIds.push(appId);
            }
        });
    },

    unpinApp: (appId) => {
        set((state) => {
             if (state.apps[appId] && state.apps[appId].isPinned) {
                state.apps[appId].isPinned = false;
                state.pinnedAppIds = state.pinnedAppIds.filter(id => id !== appId);
            }
        });
    },

    setAppRunning: (appId, isRunning) => {
        set((state) => {
            if (state.apps[appId]) {
                state.apps[appId].isRunning = isRunning;
            }
        });
    },

    updateWindowCount: (appId, count) => {
        set((state) => {
            if (state.apps[appId]) {
                state.apps[appId].windowCount = count;
                state.apps[appId].isRunning = count > 0;
            }
        });
    },

    getVisibleApps: () => {
        const state = get();
        // Return pinned apps in order, followed by unpinned running apps
        const pinnedApps = state.pinnedAppIds
            .map(id => state.apps[id])
            .filter(Boolean); // Safety check
            
        const unpinnedRunningApps = Object.values(state.apps)
            .filter(app => !app.isPinned && app.isRunning);
            
        return [...pinnedApps, ...unpinnedRunningApps];
    }
  }))
);
