let preconnectLink1 = document.createElement("link");
preconnectLink1.rel = "preconnect";
preconnectLink1.href = "https://fonts.googleapis.com";

// Create and append the preconnect link for Google Fonts gstatic
let preconnectLink2 = document.createElement("link");
preconnectLink2.rel = "preconnect";
preconnectLink2.href = "https://fonts.gstatic.com";
preconnectLink2.crossOrigin = "anonymous";

// Create and append the stylesheet link for the Inter font
let fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href =
  "https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap";

export { preconnectLink1, preconnectLink2, fontLink };
