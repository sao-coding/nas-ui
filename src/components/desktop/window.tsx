import React, { useEffect, useMemo, useRef, useState } from "react";
import { IconMaximize, IconMinus, IconX, IconSquare } from "@tabler/icons-react";
import { WindowInstance, Size, Position } from "@/store/types";
import { useWindowsStore } from "@/store/windows.store";

interface WindowProps {
  instance: WindowInstance;
  AppComponent?: React.ComponentType;
}

const clamp = (value: number, min?: number, max?: number) => {
  if (min !== undefined) value = Math.max(min, value);
  if (max !== undefined) value = Math.min(max, value);
  return value;
};

const WindowShell: React.FC<WindowProps> = ({ instance, AppComponent }) => {
  const {
    focusWindow,
    minimizeWindow,
    maximizeWindow,
    restoreWindow,
    closeWindow,
    updateWindowPosition,
    updateWindowSize,
  } = useWindowsStore();

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const dragStartPos = useRef<{ pointer: Position; windowPos: Position } | null>(null);
  const resizeStart = useRef<{ pointer: Position; size: Size } | null>(null);

  const minSize = instance.minSize || { width: 320, height: 200 };
  const maxSize = instance.maxSize;

  const handleFocus = () => {
    focusWindow(instance.id);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (isDragging && dragStartPos.current && !instance.isMaximized && !instance.isMinimized) {
      const dx = e.clientX - dragStartPos.current.pointer.x;
      const dy = e.clientY - dragStartPos.current.pointer.y;
      const nextPos: Position = {
        x: dragStartPos.current.windowPos.x + dx,
        y: dragStartPos.current.windowPos.y + dy,
      };
      updateWindowPosition(instance.id, nextPos);
    }

    if (isResizing && resizeStart.current && !instance.isMaximized) {
      const dx = e.clientX - resizeStart.current.pointer.x;
      const dy = e.clientY - resizeStart.current.pointer.y;
      const nextSize: Size = {
        width: clamp(resizeStart.current.size.width + dx, minSize.width, maxSize?.width),
        height: clamp(resizeStart.current.size.height + dy, minSize.height, maxSize?.height),
      };
      updateWindowSize(instance.id, nextSize);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    dragStartPos.current = null;
    resizeStart.current = null;
  };

  useEffect(() => {
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  });

  useEffect(() => {
    // small delay so newly mounted windows animate in
    const id = requestAnimationFrame(() => setIsReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const startDrag = (e: React.PointerEvent) => {
    if (instance.isMaximized || instance.isMinimized) return;
    e.preventDefault();
    handleFocus();
    setIsDragging(true);
    dragStartPos.current = {
      pointer: { x: e.clientX, y: e.clientY },
      windowPos: instance.position,
    };
  };

  const startResize = (e: React.PointerEvent) => {
    if (instance.isMaximized || instance.isMinimized) return;
    e.preventDefault();
    handleFocus();
    setIsResizing(true);
    resizeStart.current = {
      pointer: { x: e.clientX, y: e.clientY },
      size: instance.size,
    };
  };

  const toggleMaximize = () => {
    if (instance.isMaximized) {
      restoreWindow(instance.id);
    } else {
      maximizeWindow(instance.id);
    }
  };

  const toggleMinimize = () => {
    if (instance.isMinimized) {
      restoreWindow(instance.id);
    } else {
      minimizeWindow(instance.id);
    }
  };

  const handleClose = () => {
    if (isClosing) return;
    setIsClosing(true);
    // allow exit animation to finish before removing the window from state
    setTimeout(() => closeWindow(instance.id), 200);
  };

  const baseTranslate = instance.isMaximized
    ? "translate(0px, 0px)"
    : `translate(${instance.position.x}px, ${instance.position.y}px)`;

  const shouldHide = !isReady || isClosing || instance.isMinimized;
  const scale = shouldHide ? 0.92 : 1;
  const yOffset = shouldHide ? 12 : 0;

  const containerStyle: React.CSSProperties = instance.isMaximized
    ? {
        width: "100vw",
        height: "100vh",
        transform: `${baseTranslate} scale(${scale}) translateY(${yOffset}px)`,
      }
    : {
        width: instance.size.width,
        height: instance.size.height,
        transform: `${baseTranslate} scale(${scale}) translateY(${yOffset}px)`,
      };

  const isMinimized = instance.isMinimized;

  return (
    <div
      className={`absolute rounded-lg border shadow-lg overflow-hidden bg-card text-card-foreground select-none flex flex-col ${
        instance.isFocused ? "ring-2 ring-blue-500" : "ring-0"
      } ${isMinimized ? "opacity-80" : "opacity-100"} transition-all duration-200 ease-out will-change-transform`}
      style={{
        zIndex: instance.zIndex,
        opacity: shouldHide ? 0 : 1,
        pointerEvents: shouldHide ? "none" : "auto",
        transitionProperty: "transform, opacity",
        transitionDuration: isDragging || isResizing ? "0ms" : "200ms",
        transitionTimingFunction: "ease-out",
        ...containerStyle,
      }}
      onPointerDown={handleFocus}
    >
      <div
        className="flex items-center h-10 px-3 bg-gradient-to-r from-gray-800 via-gray-700 to-gray-800 text-white cursor-move"
        onDoubleClick={toggleMaximize}
        onPointerDown={startDrag}
      >
        <div className="flex-1 truncate text-sm font-medium">
          {instance.title}
          {instance.isMaximized && " (Maximized)"}
          {instance.isMinimized && " (Minimized)"}
        </div>
        <div className="flex items-center gap-2">
          <button
            className="grid place-items-center w-8 h-8 rounded hover:bg-white/10"
            onClick={toggleMinimize}
            aria-label="minimize"
            type="button"
          >
            <IconMinus size={16} />
          </button>
          <button
            className="grid place-items-center w-8 h-8 rounded hover:bg-white/10"
            onClick={toggleMaximize}
            aria-label="maximize"
            type="button"
          >
            {instance.isMaximized ? <IconSquare size={16} /> : <IconMaximize size={16} />}
          </button>
          <button
            className="grid place-items-center w-8 h-8 rounded hover:bg-red-500/80"
            onClick={handleClose}
            aria-label="close"
            type="button"
          >
            <IconX size={16} />
          </button>
        </div>
      </div>
 
      <div className={`bg-background text-foreground w-full flex-1 min-h-0 ${isMinimized ? "hidden" : "flex"}`}>
        <div className="w-full flex-1 min-h-0 overflow-auto">
          {AppComponent ? <AppComponent /> : <div className="p-4">App 未找到</div>}
        </div>
      </div>

      {!instance.isMaximized && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-transparent"
          onPointerDown={startResize}
        />
      )}
    </div>
  );
};

export default WindowShell;
