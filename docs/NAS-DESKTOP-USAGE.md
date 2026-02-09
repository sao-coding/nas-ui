# NAS 桌面系統 - 使用說明

## 📦 已實作的功能

### 核心狀態管理

#### 1. WindowStore（[`src/store/windows.store.ts`](src/store/windows.store.ts)）
視窗狀態管理，使用 **Zustand + Immer**

**核心參數：**
- `windows`: Map<string, Window> - 所有視窗實例
- `activeWindowId`: string | null - 當前激活的視窗
- `maxZIndex`: number - 最大 z-index 值（用於層級管理）

**主要 Actions：**
- `openWindow(appId, config?)` - 開啟新視窗
- `closeWindow(windowId)` - 關閉視窗
- `minimizeWindow(windowId)` - 最小化視窗
- `maximizeWindow(windowId)` - 最大化視窗
- `restoreWindow(windowId)` - 恢復視窗
- `focusWindow(windowId)` - 聚焦視窗
- `updateWindowPosition(windowId, position)` - 更新位置
- `updateWindowSize(windowId, size)` - 更新大小
- `bringToFront(windowId)` - 置於最上層

#### 2. DockStore（[`src/store/dock.store.ts`](src/store/dock.store.ts)）
Dock 欄狀態管理，混合模式（固定 + 執行中應用程式）

**核心參數：**
- `apps`: Map<string, App> - 所有應用程式
- `pinnedAppIds`: string[] - 固定應用程式的排序列表

**主要 Actions：**
- `registerApp(app)` - 註冊應用程式
- `pinApp(appId)` / `unpinApp(appId)` - 固定/取消固定
- `setAppRunning(appId, isRunning)` - 設定執行狀態
- `updateWindowCount(appId, count)` - 更新視窗數量
- `getVisibleApps()` - 取得 Dock 顯示的應用程式

### 元件架構

#### 1. Desktop（[`src/components/Desktop/Desktop.tsx`](src/components/Desktop/Desktop.tsx)）
桌面容器，管理所有視窗的渲染

#### 2. Window（[`src/components/Window/Window.tsx`](src/components/Window/Window.tsx)）
視窗元件，支援：
- ✅ 拖曳移動（點擊標題列）
- ✅ 最小化 / 最大化 / 關閉
- ✅ 自動 z-index 管理
- ✅ 焦點狀態視覺回饋
- ✅ 動畫效果（Framer Motion）

#### 3. DockApp（[`src/components/Dock/DockApp.tsx`](src/components/Dock/DockApp.tsx)）
Dock 應用程式圖示，功能：
- ✅ 點擊開啟新視窗
- ✅ 如已開啟則聚焦現有視窗
- ✅ 顯示運行指示器（小圓點）
- ✅ 顯示視窗數量

### 應用程式配置

檔案：[`src/config/apps.tsx`](src/config/apps.tsx)

預設包含 6 個系統應用程式：
1. 📁 檔案管理員（固定）
2. 🖼️ 相簿（固定）
3. 🎵 音樂（固定）
4. 📝 筆記（固定）
5. 💻 終端機
6. ⚙️ 系統設定

---

## 🎯 使用方式

### 如何新增應用程式

在 [`src/config/apps.tsx`](src/config/apps.tsx) 中新增：

```tsx
{
  id: 'my-app',
  name: '我的應用程式',
  icon: <IconYourIcon size={24} />,
  isPinned: true,  // 是否固定在 Dock
  order: 7,        // 排序順序
  defaultWindowConfig: {
    title: '我的應用程式',
    size: { width: 800, height: 600 },
    minimumSize: { width: 400, height: 300 },
  },
}
```

### 如何在程式中開啟視窗

```tsx
import { useWindowsStore } from '@/store/windows.store';

function MyComponent() {
  const openWindow = useWindowsStore((state) => state.openWindow);
  
  const handleClick = () => {
    // 開啟檔案管理員
    openWindow('file-manager');
    
    // 或自訂配置
    openWindow('file-manager', {
      title: '自訂標題',
      position: { x: 200, y: 200 },
      size: { width: 1000, height: 700 },
    });
  };
  
  return <button onClick={handleClick}>開啟視窗</button>;
}
```

### 如何取得視窗狀態

```tsx
import { useWindowsStore } from '@/store/windows.store';

function MyComponent() {
  // 取得所有視窗
  const windows = useWindowsStore((state) => state.windows);
  
  // 取得特定應用程式的視窗
  const getWindowsByAppId = useWindowsStore((state) => state.getWindowsByAppId);
  const fileManagerWindows = getWindowsByAppId('file-manager');
  
  return <div>共有 {windows.size} 個視窗開啟</div>;
}
```

---

## 🔧 技術細節

### 為什麼使用 Immer？

✅ **簡化複雜狀態更新**
```tsx
// 不使用 Immer
set((state) => ({
  windows: new Map(state.windows).set(windowId, {
    ...state.windows.get(windowId)!,
    position: { ...position }
  })
}))

// 使用 Immer
set(produce((state) => {
  const window = state.windows.get(windowId);
  if (window) {
    window.position = position;
  }
}))
```

✅ **處理 Map 和複雜巢狀結構更直觀**  
✅ **避免手動深拷貝錯誤**  
✅ **程式碼更易讀和維護**

### Z-Index 管理策略

採用**增量式管理**：
- 初始值：1000
- 每次聚焦視窗時：`maxZIndex += 1`
- 防止溢位：超過 100000 時重新排序所有視窗

優點：
- 簡單可靠
- 不需要重新計算所有視窗
- 效能好

### Store 同步機制

WindowStore 和 DockStore 的互動：

1. **開啟視窗時**：
   ```
   用戶點擊 Dock 圖示
   → DockApp 呼叫 openWindow(appId)
   → WindowStore 建立視窗
   → 通知 DockStore 更新 isRunning 和 windowCount
   ```

2. **關閉視窗時**：
   ```
   WindowStore.closeWindow()
   → 檢查該應用程式剩餘視窗數
   → 更新 DockStore 的 windowCount
   → 如果沒有剩餘視窗，設定 isRunning = false
   ```

---

## 📂 檔案結構

```
src/
├── store/
│   ├── types.ts              # 共用類型定義
│   ├── windows.store.ts      # 視窗狀態管理
│   └── dock.store.ts         # Dock 狀態管理
├── config/
│   └── apps.tsx              # 應用程式配置
├── components/
│   ├── Window/
│   │   ├── Window.tsx        # 視窗元件
│   │   └── index.ts
│   ├── Desktop/
│   │   ├── Desktop.tsx       # 桌面容器
│   │   └── index.ts
│   └── Dock/
│       ├── DockApp.tsx       # Dock 應用程式圖示
│       └── index.ts
└── routes/
    └── index.tsx             # 首頁（整合所有元件）
```

---

## 🚀 下一步開發建議

### 階段一：完善基礎功能
- [ ] 實作視窗調整大小（resize handles）
- [ ] 視窗雙擊標題列最大化/還原
- [ ] 右鍵選單（關閉所有視窗等）
- [ ] 鍵盤快捷鍵（Cmd+W 關閉視窗等）

### 階段二：進階功能
- [ ] 視窗吸附（snap to edges）
- [ ] 多桌面/工作區
- [ ] 視窗分組
- [ ] 全螢幕模式
- [ ] 視窗切換動畫優化

### 階段三：持久化與優化
- [ ] 使用 `zustand/middleware/persist` 儲存 Dock 配置
- [ ] 記憶視窗位置和大小
- [ ] 效能優化（虛擬化、memo）
- [ ] 無障礙功能（鍵盤導航、螢幕閱讀器）

### 階段四：實際應用內容
- [ ] 實作檔案管理員內容
- [ ] 實作相簿檢視器
- [ ] 實作音樂播放器
- [ ] 實作系統設定介面

---

## 💡 常見問題

### Q: 如何自訂視窗樣式？
A: 修改 [`Window.tsx`](src/components/Window/Window.tsx) 中的 `className`，使用 Tailwind CSS 類別。

### Q: 如何限制視窗最大數量？
A: 在 [`WindowStore.openWindow`](src/store/windows.store.ts) 中加入檢查：
```tsx
if (state.windows.size >= MAX_WINDOWS) {
  console.warn('已達視窗上限');
  return windowId;
}
```

### Q: 如何實作視窗間通訊？
A: 可以在 WindowStore 中新增一個 `messages` 狀態，或使用 React Context。

### Q: Dialog 元件要用在哪裡？
A: Dialog 元件可用於：
- 系統通知彈窗
- 確認對話框（如關閉前確認）
- 設定視窗內的次級對話框
- 不需要在 Dock 顯示的臨時視窗

---

## 📖 相關文件

- [架構規劃文件](plans/nas-desktop-state-management.md)
- [Zustand 官方文檔](https://zustand-demo.pmnd.rs/)
- [Immer 官方文檔](https://immerjs.github.io/immer/)
- [Framer Motion 官方文檔](https://www.framer.com/motion/)
