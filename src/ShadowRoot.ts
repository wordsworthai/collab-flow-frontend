export class ShadowRootSingleton {
  private static instance: ShadowRoot;

  private constructor() {}

  public static getInstance(): ShadowRoot {
    if (!ShadowRootSingleton.instance) {
      const main = document.createElement("div");
      main.style.position = "absolute";
      main.style.top = "0px";
      main.style.left = "0px";
      main.style.zIndex = "9999";
      main.innerHTML = `<div>test</div>`; // as soon as a shadow dom is attached, this content is nullified
      main.id = "shadowhost";
      ShadowRootSingleton.instance = main.attachShadow({ mode: "open" });
      document.body.appendChild(main); // adding it to the body right here.
    }
    return ShadowRootSingleton.instance;
  }
}
