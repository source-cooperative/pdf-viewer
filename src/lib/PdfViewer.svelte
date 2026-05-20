<script lang="ts">
  import { onMount } from "svelte";

  import { Maximize2, Minimize2, ZoomIn, ZoomOut } from "lucide-svelte";
  import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf.mjs";
  import { EventBus, PDFLinkService, PDFViewer } from "pdfjs-dist/legacy/web/pdf_viewer.mjs";
  import workerSrc from "pdfjs-dist/legacy/build/pdf.worker.mjs?url";
  import "pdfjs-dist/legacy/web/pdf_viewer.css";

  import Button from "./Button.svelte";

  GlobalWorkerOptions.workerSrc = workerSrc;

  let { pdfUrl }: { pdfUrl: string } = $props();
  let container: HTMLDivElement;
  let pdfViewer: PDFViewer;
  let isFullScreen = $state(false);

  const toggleFullScreen = () => {
    if (!container) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      document.body.requestFullscreen();
    }
  };

  onMount(() => {
    const eventBus = new EventBus();
    const linkService = new PDFLinkService({ eventBus });
    pdfViewer = new PDFViewer({ container, eventBus, linkService });
    linkService.setViewer(pdfViewer);

    eventBus.on("pagesinit", () => {
      pdfViewer.currentScaleValue = "page-fit";
    });

    const loadingTask = getDocument({
      url: pdfUrl,
      wasmUrl: "/pdfjs/wasm/",
      cMapUrl: "/pdfjs/cmaps/",
      standardFontDataUrl: "/pdfjs/standard_fonts/",
      iccUrl: "/pdfjs/iccs/"
    });
    loadingTask.promise.then((pdfDocument) => {
      pdfViewer.setDocument(pdfDocument);
      linkService.setDocument(pdfDocument, null);
    });

    const handleFullscreenChange = () => {
      isFullScreen = !!document.fullscreenElement;
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      loadingTask.destroy();
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  });
</script>

<div class="relative w-screen h-screen">
  <div id="toolbar" class="absolute top-0 left-0 z-1 flex flex-col m-2 gap-1">
    <Button icon={ZoomIn} onclick={() => pdfViewer.increaseScale({ steps: 1.5 })} title="Zoom in" />
    <Button icon={ZoomOut} onclick={() => pdfViewer.decreaseScale({ steps: 1.5 })} title="Zoom out" />
    <Button icon={isFullScreen ? Minimize2 : Maximize2} onclick={toggleFullScreen} title="Toggle full screen" />
  </div>
  <div bind:this={container} class="absolute w-full h-full z-0 overflow-auto bg-source-950">
    <div class="pdfViewer"></div>
  </div>
</div>
