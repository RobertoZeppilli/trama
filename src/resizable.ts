// Subpath `@robzepdev/trama/resizable` (ADR 0003): never export it from index.ts, which must not reach react-resizable-panels.
export { ResizableHandle, ResizablePanel, ResizablePanelGroup, type ResizableHandleProps, type ResizablePanelGroupProps, type ResizablePanelProps } from "./components/resizable";
