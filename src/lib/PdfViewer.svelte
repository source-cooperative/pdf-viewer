<script lang="ts">
  import { onMount } from "svelte";

  // @ts-ignore
  import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf.mjs";
  // @ts-ignore
  import { EventBus, PDFLinkService, PDFViewer, type PDFDocumentProxy } from "pdfjs-dist/legacy/web/pdf_viewer.mjs";
  import workerSrc from "pdfjs-dist/legacy/build/pdf.worker.mjs?url";
  import "pdfjs-dist/legacy/web/pdf_viewer.css";

  GlobalWorkerOptions.workerSrc = workerSrc;

  let { pdfUrl }: { pdfUrl: string } = $props();
  let container: HTMLDivElement;

  onMount(() => {
    const eventBus = new EventBus();
    const linkService = new PDFLinkService({ eventBus });
    const pdfViewer = new PDFViewer({ container, eventBus, linkService });
    linkService.setViewer(pdfViewer);

    eventBus.on("pagesinit", () => {
      pdfViewer.currentScaleValue = "page-width";
    });

    const loadingTask = getDocument({
      url: pdfUrl,
      wasmUrl: "/pdfjs/wasm/",
      cMapUrl: "/pdfjs/cmaps/",
      standardFontDataUrl: "/pdfjs/standard_fonts/",
      iccUrl: "/pdfjs/iccs/"
    });
    loadingTask.promise.then((pdfDocument: PDFDocumentProxy) => {
      pdfViewer.setDocument(pdfDocument);
      linkService.setDocument(pdfDocument, null);
    });

    return () => {
      loadingTask.destroy();
    };
  });
</script>

<div bind:this={container} class="absolute w-full h-full z-0 overflow-auto bg-source-950">
  <!-- pdfViewer class is required for PDF.js native styling -->
  <div class="pdfViewer"></div>
</div>
