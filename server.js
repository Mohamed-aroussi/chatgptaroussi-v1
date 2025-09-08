import express from 'express';
import { GoogleGenAI } from '@google/genai';
import * as fs from 'node:fs';
import cors from 'cors'; // Import cors

const app = express();
const port = 3000;

app.use(express.json());
app.use(cors()); // Enable CORS for all routes

const API_KEY = "AIzaSyArCZNz11oAxLw8xC74pHhjGnomjP6gdXI"; // Replace with your actual API key
const ai = new GoogleGenAI({ apiKey: API_KEY });

app.post('/generate-image', async (req, res) => {
  const { prompt, numberOfImages = 1 } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: numberOfImages,
      },
    });

    const generatedImagesData = [];
    let idx = 1;
    for (const generatedImage of response.generatedImages) {
      let imgBytes = generatedImage.image.imageBytes;
      // For a web server, it's better to send base64 data directly
      generatedImagesData.push(imgBytes);
      // Optionally save to disk on the server side if needed
      // const buffer = Buffer.from(imgBytes, "base64");
      // fs.writeFileSync(`imagen-${idx}.png`, buffer);
      idx++;
    }
    res.json({ images: generatedImagesData });

  } catch (error) {
    console.error('Error generating image:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});