---
"@robzepdev/trama": minor
---

`ToastProvider` accepts a `toastManager` prop and `createToastManager` is now exported, so several providers on one page can each show their own toasts. Without `toastManager`, `toast()` works as before.
