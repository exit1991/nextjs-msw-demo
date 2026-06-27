declare global {
  interface Window {
    __mswReady?: Promise<void>;
  }
}

if (
  process.env.NODE_ENV === "development" &&
  process.env.NEXT_PUBLIC_API_MOCKING !== "disabled"
) {
  window.__mswReady = import("./mocks/browser")
    .then(({ worker }) => worker.start({ onUnhandledRequest: "bypass" }))
    .then(() => {
      console.log("[MSW] Mock Service Worker is ready.");
    })
    .catch((error) => {
      console.error("[MSW] Failed to start worker", error);
    });
}

export {};
