import { createOpenAI } from "@ai-sdk/openai";
import {
  customProvider,
  extractReasoningMiddleware,
  wrapLanguageModel,
} from "ai";

const openai = createOpenAI({
  apiKey: process.env.NEXT_PUBLIC_OPENAI_API_KEY,
});

export const myProvider = customProvider({
  languageModels: {
    "chat-model": openai("gpt-4o-mini"), // Cheapest GPT-4 variant
    "chat-model-reasoning": wrapLanguageModel({
      model: openai("gpt-3.5-turbo"), // Cheapest for reasoning
      middleware: extractReasoningMiddleware({ tagName: "think" }),
    }),
    "title-model": openai("gpt-3.5-turbo"), // Cheapest for titles
    "artifact-model": openai("gpt-4o-mini"), // Cheap but good quality
  },
  imageModels: {
    "small-model": openai.image("dall-e-3"), // Keep image generation
  },
});
