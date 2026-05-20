import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-svelte";

import PdfViewer from "./PdfViewer.svelte";

describe("PdfViewer", () => {
  it("should render PDF viewer container element", async () => {
    const testContainer = document.createElement("div");
    testContainer.id = "pdf-viewer";
    testContainer.style.position = "relative";
    testContainer.style.width = "800px";
    testContainer.style.height = "600px";
    document.body.appendChild(testContainer);

    render(PdfViewer, {
      props: {
        pdfUrl:
          "https://upload.wikimedia.org/wikipedia/commons/4/49/A_bibliography_of_scarce_or_out_of_print_North_American_amateur_and_trade_periodicals_devoted_more_or_less_to_ornithology_%28IA_bibliographyofsc00burn%29.pdf",
      },
      target: testContainer,
    });

    const viewer = page.getById("pdf-viewer");
    await expect.element(viewer).toBeInTheDocument();
  });
});
