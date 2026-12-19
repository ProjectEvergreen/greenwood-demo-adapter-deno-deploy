import { html } from "lit";
import { getRuntimeInfo } from "../services/runtime.ts";

export function getFrontmatter() {
  return {
    title: "Deno Runtime",
    imports: [`/scripts/get-runtime.ts type="module"`],
  };
}

export function getBody() {
  const runtimeInfo = JSON.stringify(getRuntimeInfo(), null, 2);
  return html`
    <article>
      <h2>Deno Runtime (SSR)</h2>
      <p>
        This data was rendered on the server using the global <code>Deno</code> namespace.
      </p>
      <h3>SSR response</h3>
      <pre class="runtime-output">${runtimeInfo}</pre>

      <section data-runtime-demo>
        <button type="button">Fetch runtime data from the API</button>
        <h3>API response</h3>
        <output class="runtime-output" aria-live="polite">
          Click the button to call <code>/api/runtime</code>.
        </output>
      </section>
    </article>
  `;
}
