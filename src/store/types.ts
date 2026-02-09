import { Icon } from "@tabler/icons-react";

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

// 視窗狀態
export type WindowState = 'minimized' | 'maximized' | 'normal';

// 視窗「設定」階段（還沒真的開）
export interface WindowConfig {
  id: string; // 每個視窗實例的唯一 ID
  appId: string; // 對應的 App ID
  title: string; // 視窗標題
  icon?: string; // 視窗圖示
  initialPosition?: Position; // 初始位置
  initialSize?: Size; // 初始大小
  minSize?: Size; // 最小大小
  maxSize?: Size; // 最大大小
}

// 視窗「執行中實體」
export interface WindowInstance extends WindowConfig {
  position: Position; // 目前位置
  size: Size; // 目前大小
  state: WindowState; // 目前狀態
  zIndex: number; // 目前層級
  openedAt?: number; // 視窗建立（開啟）的時間戳，用於保持工作列順序
  isFocused: boolean; // 是否聚焦
  isMinimized: boolean; // 是否最小化
  isMaximized: boolean; // 是否最大化
  prevPosition?: Position; // 用於從最大化還原
  prevSize?: Size; // 用於從最大化還原
}

export interface AppConfig {
  id: string; // 每個 App 的唯一 ID
  title: string; // App 標題
  icon: Icon; // App 圖示
  component: React.ComponentType; // App 組件
  defaultWindowConfig?: Partial<WindowConfig>; // 預設視窗配置
}

export interface AppState {
  isRunning: boolean; // 是否正在運行
  windowCount: number; // 視窗數量
  isPinned: boolean; // 是否固定
}
