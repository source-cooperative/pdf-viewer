<script lang="ts">
  import { onMount } from "svelte";

  import { Maximize2, Minimize2, ZoomIn, ZoomOut } from "lucide-svelte";
  import {
    getDocument,
    GlobalWorkerOptions,
    type PDFDocumentProxy
  } from "pdfjs-dist/legacy/build/pdf.mjs";
  import { EventBus, PDFLinkService, PDFViewer } from "pdfjs-dist/legacy/web/pdf_viewer.mjs";
  import workerSrc from "pdfjs-dist/legacy/build/pdf.worker.mjs?url";
  import "pdfjs-dist/legacy/web/pdf_viewer.css";

  import { base } from "$app/paths";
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
      pdfViewer.currentScaleValue = "auto";
      requestAnimationFrame(() => {
        container.scrollTop = 0;
      });
    });

    const loadingTask = getDocument({
      url: pdfUrl,
      wasmUrl: `${base}/pdfjs/wasm/`,
      cMapUrl: `${base}/pdfjs/cmaps/`,
      standardFontDataUrl: `${base}/pdfjs/standard_fonts/`,
      iccUrl: `${base}/pdfjs/iccs/`
    });
    loadingTask.promise.then((pdfDocument: PDFDocumentProxy) => {
      pdfViewer.setDocument(pdfDocument);
      linkService.setDocument(pdfDocument, null);
    });

    const handleFullscreenChange = () => {
      isFullScreen = !!document.fullscreenElement;
    };

    let wheelDeltaAccumulator = 0;
    let wheelTimeoutId: ReturnType<typeof setTimeout> | null = null;
    let lastWheelClientX = 0;
    let lastWheelClientY = 0;

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey) {
        event.preventDefault();

        wheelDeltaAccumulator += event.deltaY;
        lastWheelClientX = event.clientX;
        lastWheelClientY = event.clientY;

        if (wheelTimeoutId !== null) {
          clearTimeout(wheelTimeoutId);
        }

        wheelTimeoutId = setTimeout(() => {
          const containerRect = container.getBoundingClientRect();
          const origin = [
            lastWheelClientX - containerRect.left,
            lastWheelClientY - containerRect.top
          ];

          if (wheelDeltaAccumulator < 0) {
            pdfViewer.increaseScale({ steps: 0.5, origin });
          } else if (wheelDeltaAccumulator > 0) {
            pdfViewer.decreaseScale({ steps: 0.5, origin });
          }
          wheelDeltaAccumulator = 0;
          wheelTimeoutId = null;
        }, 2.5);
      }
    };

    const handleKeydown = (event: KeyboardEvent) => {
      const isMacOS = navigator.platform.toLowerCase().indexOf("mac") >= 0;
      const modifierKey = isMacOS ? event.metaKey : event.ctrlKey;

      switch (event.key) {
        case "ArrowUp":
          if (modifierKey) {
            event.preventDefault();
            container.scrollTop = 0;
            return;
          }
          event.preventDefault();
          container.scrollBy(0, -50);
          return;
        case "ArrowDown":
          if (modifierKey) {
            event.preventDefault();
            container.scrollTop = container.scrollHeight;
            return;
          }
          event.preventDefault();
          container.scrollBy(0, 50);
          return;
        case "ArrowLeft":
          event.preventDefault();
          pdfViewer.previousPage();
          return;
        case "ArrowRight":
          event.preventDefault();
          pdfViewer.nextPage();
          return;
        case "PageUp":
          event.preventDefault();
          pdfViewer.previousPage();
          return;
        case "PageDown":
          event.preventDefault();
          pdfViewer.nextPage();
          return;
        case "Home":
          event.preventDefault();
          container.scrollTop = 0;
          return;
        case "End":
          event.preventDefault();
          container.scrollTop = container.scrollHeight;
          return;
      }

      if (!modifierKey) return;

      switch (event.key) {
        case "+":
        case "=":
          event.preventDefault();
          pdfViewer.increaseScale({ steps: 1.5 });
          break;
        case "-":
        case "_":
          event.preventDefault();
          pdfViewer.decreaseScale({ steps: 1.5 });
          break;
        case "9":
          event.preventDefault();
          pdfViewer.currentScaleValue = "page-fit";
          break;
        case "0":
          event.preventDefault();
          pdfViewer.currentScaleValue = "auto";
          break;
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    container.addEventListener("wheel", handleWheel, { passive: false });
    document.addEventListener("keydown", handleKeydown);

    return () => {
      loadingTask.destroy();
      if (wheelTimeoutId !== null) {
        clearTimeout(wheelTimeoutId);
      }
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      container.removeEventListener("wheel", handleWheel);
      document.removeEventListener("keydown", handleKeydown);
    };
  });
</script>

<div class="relative w-screen h-screen">
  <div id="toolbar" class="absolute top-0 left-0 z-1 flex flex-col m-2 gap-1">
    <Button icon={ZoomIn} onclick={() => pdfViewer.increaseScale({ steps: 1.5 })} title="Zoom in" />
    <Button
      icon={ZoomOut}
      onclick={() => pdfViewer.decreaseScale({ steps: 1.5 })}
      title="Zoom out"
    />
    <Button
      icon={isFullScreen ? Minimize2 : Maximize2}
      onclick={toggleFullScreen}
      title="Toggle full screen"
    />
  </div>
  <div bind:this={container} class="absolute w-full h-full z-0 overflow-auto bg-source-950">
    <div class="pdfViewer"></div>
  </div>
</div>
