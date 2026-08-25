let themeToggleBtn = document.querySelector(".theme-toggle");
let promptForm = document.querySelector(".prompt-form");
let promptInput = document.querySelector(".prompt-input");
let randomPromptBtn = document.querySelector(".prompt-btn");
let generateBtn = document.querySelector(".generate-btn");
let modelSelect = document.getElementById("model-select");
let ratioSelect = document.getElementById("ratio-select");
let countSelect = document.getElementById("count-select");
let gridGallery = document.querySelector(".gallery-grid");

let examplePrompts = [
  "A hidden underwater city with glowing towers and colorful coral gardens",
  "A tiny village built inside giant flowers with little houses and bridges",
  "An enchanted castle floating above the clouds with waterfalls falling into the sky",
  "A futuristic ocean city with glass buildings and flying boats under a blue sky",
  "A cozy treehouse village connected by wooden bridges among giant ancient trees",
  "A magical library inside a giant crystal cave filled with floating books",
  "A steampunk train traveling across a giant desert with mechanical birds in the sky",
  "A peaceful moon village with glowing houses and gardens under a starry sky",
  "A small dragon flying above a magical village surrounded by glowing forests",
  "A futuristic city built around a giant waterfall with flying cars and green gardens",
  "An ancient jungle temple covered in vines with glowing flowers around the entrance",
  "A floating island with a small village, colorful trees, and waterfalls falling through the clouds",
  "A robot exploring a mysterious planet filled with giant glowing crystals",
  "A cozy winter village surrounded by snowy mountains and warm glowing houses",
  "A magical ocean kingdom with underwater palaces, glowing plants, and friendly sea creatures",
];

// set theme based on saved prefrence or system default
(() => {
  let savedTheme = localStorage.getItem("theme");
  let systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;

  let isDarkTheme = savedTheme === "dark" || (!savedTheme && systemPrefersDark);
  document.body.classList.toggle("dark-theme", isDarkTheme);
  themeToggleBtn.querySelector("i").className = isDarkTheme
    ? "fa-solid fa-sun"
    : "fa-solid fa-moon";
})();

//swith between dark and light theme
let toggleTheme = () => {
  let isDarkTheme = document.body.classList.toggle("dark-theme");
  localStorage.setItem("theme", isDarkTheme ? "dark" : "light");
  themeToggleBtn.querySelector("i").className = isDarkTheme
    ? "fa-solid fa-sun"
    : "fa-solid fa-moon";
};

// calculate width and height based on  chosen ratio
let getImageDimensions = (aspectRatio, baseSize = 512) => {
  let [width, height] = aspectRatio.split("/").map(Number);
  let scaleFactor = baseSize / Math.sqrt(width * height);

  let calculatedWidth = Math.round(width * scaleFactor);
  let calculatedHeight = Math.round(height * scaleFactor);

  // Ai model requerment
  calculatedWidth = Math.floor(calculatedWidth / 16) * 16;
  calculatedHeight = Math.floor(calculatedHeight / 16) * 16;

  return { width: calculatedWidth, height: calculatedHeight };
};
// replace loading spinner with the acutal image
let updatedImageCards = (imageIndex, imageUrl) => {
  let imgCard = document.getElementById(`img-card-${imageIndex}`);
  if (!imgCard) return;

  imgCard.classList.remove("loading");
  imgCard.innerHTML = `<img src="${imageUrl}" class="result-img" />
              <div class="img-overley">
                <a href="${imageUrl}" class="img-dawnload-btn" download="${Date.now()}.png">
                  <i class="fa-solid fa-download"></i>
                </a>
              </div>
            </div>`;
};

// Send request to Hugging Face API to create images
let generateImages = async (
  selectModel,
  imageCount,
  aspectRatio,
  promptText,
) => {
  const { width, height } = getImageDimensions(aspectRatio);

  generateBtn.setAttribute("disabled", "true");

  let imagePromises = Array.from({ length: imageCount }, async (_, i) => {
    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          model: selectModel,
          prompt: promptText,
          width: width,
          height: height,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      const result = await response.json();

      console.log("Generated image:", result);

      updatedImageCards(i, result.imageUrl);
    } catch (error) {
      console.error(`Image ${i} generation failed:`, error);

      const imgCard = document.getElementById(`img-card-${i}`);

      if (imgCard) {
        imgCard.classList.replace("loading", "error");

        const statusText = imgCard.querySelector(".status-text");

        if (statusText) {
          statusText.textContent =
            "Generation Failed! Check Console for more details.";
        }
      }
    }
  });

  await Promise.allSettled(imagePromises);

  generateBtn.removeAttribute("disabled");
};

// Create placeholder cards with loading spinner
let creteImageCards = (selectModel, imageCount, aspectRatio, promptText) => {
  gridGallery.innerHTML = "";

  for (let i = 0; i < imageCount; i++) {
    gridGallery.innerHTML += `<div class="img-card loading" id="img-card-${i}" style="aspect-ratio:${aspectRatio}">
              <div class="status-container">
                <div class="spinner"></div>
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p class="status-text">Generating...</p>
              </div>
              <img src="test.jpg" class="result-img" />
            </div>`;
  }
  generateImages(selectModel, imageCount, aspectRatio, promptText);
};

//control on Form Submit
let handleFormSubmit = (e) => {
  e.preventDefault();
  //get form values
  let selectModel = modelSelect.value;
  let imageCount = parseInt(countSelect.value) || 1;
  let aspectRatio = ratioSelect.value || "1/1";
  let promptText = promptInput.value.trim();
  creteImageCards(selectModel, imageCount, aspectRatio, promptText);
};

//Fill prompt input with random prompt
randomPromptBtn.addEventListener("click", () => {
  let prompt =
    examplePrompts[Math.floor(Math.random() * examplePrompts.length)];
  promptInput.value = prompt;
  promptInput.focus();
});

promptForm.addEventListener("submit", handleFormSubmit);
themeToggleBtn.addEventListener("click", toggleTheme);
