import { AppConfig } from "@/store/types";
import { IconAppWindow, IconSettings, IconTerminal2 } from "@tabler/icons-react";
import { ExampleApp } from "@/components/apps/example-app";
import { ComponentExample } from "@/components/component-example";

export const INITIAL_APPS: AppConfig[] = [
  {
    id: "example-app",
    title: "Example App",
    icon: IconAppWindow,
    component: ExampleApp,
    defaultWindowConfig: {
      title: "My First App",
      initialSize: { width: 400, height: 300 }
    }
  },
  {
      id: "component-gallery",
      title: "Component Gallery",
      icon: IconSettings,
      component: ComponentExample, 
      defaultWindowConfig: {
          title: "UI Components",
          initialSize: { width: 800, height: 600 }
      }
  },
   {
      id: "terminal",
      title: "Terminal",
      icon: IconTerminal2,
      component: ComponentExample,
      defaultWindowConfig: {
          title: "Terminal",
          initialSize: { width: 600, height: 400 }
      }
  }
];
