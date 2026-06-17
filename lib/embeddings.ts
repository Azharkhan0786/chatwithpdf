import { OpenAIEmbeddings } from "@langchain/openai";
import { HuggingFaceInferenceEmbeddings } from "@langchain/community/embeddings/hf";

const hfEmbeddings = new HuggingFaceInferenceEmbeddings({
  apiKey: process.env.HUGGINGFACE_API_KEY,
  model: "BAAI/bge-large-en-v1.5", // ✅ outputs 1024 dimensions
});

export async function getEmbedding(text: string): Promise<number[]> {
  try {
    const openaiEmbeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
    });
    return await openaiEmbeddings.embedQuery(text);
  } catch (openaiError: any) {
    console.warn("OpenAI failed, using HuggingFace:", openaiError.message);
    return await hfEmbeddings.embedQuery(text);
  }
}

// Batch embed all chunks at once instead of one by one
export async function getEmbeddings(texts: string[]): Promise<number[][]> {
  try {
    const openaiEmbeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
    });
    return await openaiEmbeddings.embedDocuments(texts);
  } catch (openaiError: any) {
    console.warn("OpenAI failed, using HuggingFace batch:", openaiError.message);
    return await hfEmbeddings.embedDocuments(texts);
  }
}