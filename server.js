import express from "express";
import dotenv from "dotenv";
import { InferenceClient } from "@huggingface/inference";

dotenv.config();

console.log("HF token exists:", !!process.env.HF_TOKEN);
console.log("HF token starts with:", process.env.HF_TOKEN?.substring(0, 3));
console.log("HF token length:", process.env.HF_TOKEN?.length);

const app = express();
const PORT = process.env.PORT || 3000;

const hf = new InferenceClient(process.env.HF_TOKEN);

app.use(express.json());
app.use(express.static("public"));

app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, model, width, height } = req.body;

    if (!prompt) {
      return res.status(400).json({
        error: "Prompt is required.",
      });
    }

    const selectedModel = model || "black-forest-labs/FLUX.1-schnell";

    console.log("Selected Model:", selectedModel);
    console.log("Prompt:", prompt);
    console.log("Size:", width, "x", height);

    const image = await hf.textToImage({
      model: selectedModel,
      inputs: prompt,
      parameters: {
        width: width || 1024,
        height: height || 1024,
      },
    });

    const buffer = Buffer.from(await image.arrayBuffer());

    const contentType = image.type || "image/png";

    const imageUrl = `data:${contentType};base64,${buffer.toString("base64")}`;

    console.log("Image generated successfully.");

    res.json({
      imageUrl,
    });
  } catch (error) {
    console.error("Generation error:", error);

    res.status(500).json({
      error: error.message || "Image generation failed.",
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
