globalThis.addEventListener("DOMContentLoaded", () => {
  const runtimeDemo = document.querySelector<HTMLElement>(
    "[data-runtime-demo]",
  );

  if (!runtimeDemo) {
    return;
  }

  const button = runtimeDemo.querySelector<HTMLButtonElement>("button");
  const output = runtimeDemo.querySelector<HTMLOutputElement>("output");

  button?.addEventListener("click", async () => {
    button.disabled = true;

    if (output) {
      output.textContent = "Loading...";
    }

    try {
      const response = await fetch("/api/runtime");

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      if (output) {
        output.textContent = JSON.stringify(await response.json(), null, 2);
      }
    } catch (error) {
      if (output) {
        output.textContent = error instanceof Error
          ? error.message
          : "Unable to load runtime information.";
      }
    } finally {
      button.disabled = false;
    }
  });
});
