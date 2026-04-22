export const setElementStyle = (
  element: HTMLElement,
  styles: Partial<CSSStyleDeclaration>
): void => {
  Object.assign(element.style, styles);
};

export const getElementPosition = (
  element: HTMLElement
): { left: number; top: number } => {
  const rect = element.getBoundingClientRect();
  return { left: rect.left + window.scrollX, top: rect.top + window.scrollY };
};

export const initializeToolbarDrag = (shadowRoot: ShadowRoot): void => {
  const toolbar = shadowRoot.getElementById("editor-toolbar") as HTMLElement;

  if (!toolbar) {
    console.error("Toolbar element not found.");
    return;
  }

  let isDragging = false;
  let startX: number = 0;
  let startY: number = 0;
  let initialPosition: { left: number; top: number } = { left: 0, top: 0 };

  const onMouseDown = (e: MouseEvent): void => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    initialPosition = getElementPosition(toolbar);
    setElementStyle(toolbar, { cursor: "move" });
  };

  const onMouseMove = (e: MouseEvent): void => {
    if (isDragging) {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      const scrollX = window.scrollX;
      const scrollY = window.scrollY;

      setElementStyle(toolbar, {
        left: `${initialPosition.left + dx - scrollX}px`,
        top: `${initialPosition.top + dy - scrollY}px`,
        position: "absolute", // Ensure the toolbar is positioned absolutely
        transform: "translateX(0)", // Reset any transformations
        bottom: "auto",
        right: "auto",
      });
    }
  };

  const onMouseUp = (): void => {
    isDragging = false;
    setElementStyle(toolbar, { cursor: "default" });
  };

  toolbar.addEventListener("mousedown", onMouseDown);
  toolbar.addEventListener("mousemove", onMouseMove);
  toolbar.addEventListener("mouseup", onMouseUp);

  // Clean up event listeners if the toolbar is removed
  const cleanup = (): void => {
    toolbar.removeEventListener("mousedown", onMouseDown);
    toolbar.removeEventListener("mousemove", onMouseMove);
    toolbar.removeEventListener("mouseup", onMouseUp);
  };

  // Use a mutation observer to clean up if toolbar is removed
  new MutationObserver((mutationsList) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    for (const mutation of mutationsList) {
      if (!shadowRoot.contains(toolbar)) {
        cleanup();
        break;
      }
    }
  }).observe(shadowRoot, { childList: true, subtree: true });
};

export const isMobile = () => {
  const mobileBreakpoint = 768;
  return window.innerWidth < mobileBreakpoint;
};

export const fetchSandboxSectionIdToHtmlBundleSectionIdMapping = () => {
  const shopifySections = Array.from(
    document.querySelectorAll('[id^="shopify-section"]')
  ) as HTMLElement[];

  const sectionIdMapping = new Map<string, string>();

  shopifySections.forEach((section) => {
    const sandboxSectionId = section.id;

    // Match pattern: beginning--numbers__rest
    // Captures three groups:
    // 1. Everything before the numbers (shopify-section-template)
    // 2. The numbers themselves
    // 3. Everything after the double underscore
    const regex = /^(shopify-section-template--)\d+__(.*)/;
    const match = sandboxSectionId.match(regex);

    if (match) {
      const [_, prefix, sectionIdentifier] = match;
      const normalizedSectionId = `${prefix}${sectionIdentifier}`;
      sectionIdMapping.set(sandboxSectionId, normalizedSectionId);
    }
  });

  return sectionIdMapping;
};

export const fetchHtmlToSandboxMapping = (
  sectionIdMapping: Map<string, string>
): Map<string, string> => {
  const reverseMapping = new Map<string, string>();
  sectionIdMapping.forEach((htmlBundleId, sandboxId) => {
    reverseMapping.set(htmlBundleId, sandboxId);
  });
  return reverseMapping;
};
