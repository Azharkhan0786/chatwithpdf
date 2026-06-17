// import { Pinecone } from "@pinecone-database/pinecone";
// import { downloadFromS3 } from "./s3-server";
// import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
// import path from "path";

// export const getPineconeClient = () => {
//   return new Pinecone({
//     apiKey: process.env.PINECONE_API_KEY!,
//   });
// };

// type PDFPage = {
//   pageContent: string;
//   metadata: {
//     loc: { pageNumber: number };
//   };
// };

// export async function loadS3IntoPinecone(file_key: string) {
//       // 1. Download PDF from S3

//   console.log("downloading s3 into file system");
//   const file_name = await downloadFromS3(file_key);
//   if (!file_name) {
//     throw new Error("Failed to download file from S3");
//   }

//   //2. Load PDF
//   console.log("loading pdf into memory" + file_name);

//   const loader = new PDFLoader(file_name, {
//     pdfjs: () =>
//       // @ts-ignore
//       import("pdfjs-dist/legacy/build/pdf.js").then((m) => {
//         m.GlobalWorkerOptions.workerSrc = path.join(
//           process.cwd(),
//           "node_modules/pdfjs-dist/legacy/build/pdf.worker.js"
//         );
//         return m;
//       }),
//   });

//   const pages = (await loader.load()) as PDFPage[];

//   //3. split into chunks or split and segment the pdf into pages
   
  
// }

// import { downloadFromS3 } from "./s3-server";
// import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
// import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
// import path from "path";
// import { getEmbeddings } from "./embeddings";

// type PDFPage = {
//   pageContent: string;
//   metadata: { loc: { pageNumber: number } };
// };

// export async function loadS3IntoPinecone(file_key: string, file_name: string) {
//   // 1. Download PDF from S3
//   console.log("downloading s3 into file system");
//   const file_path = await downloadFromS3(file_key);
//   if (!file_path) {
//     throw new Error("Failed to download file from S3");
//   }

//   // 2. Load PDF into memory
//   console.log("loading pdf into memory: " + file_path);
//   const loader = new PDFLoader(file_path, {
//     pdfjs: () =>
//       import("pdfjs-dist/legacy/build/pdf.js").then((m: any) => {
//         m.GlobalWorkerOptions.workerSrc = path.join(
//           process.cwd(),
//           "node_modules/pdfjs-dist/legacy/build/pdf.worker.js"
//         );
//         return m;
//       }),
//   });

//   const pages = (await loader.load()) as PDFPage[];
//   console.log(`PDF loaded with ${pages.length} pages`);

//   // 3. Split pages into chunks
//   const splitter = new RecursiveCharacterTextSplitter({
//     chunkSize: 1000,
//     chunkOverlap: 200,
//   });

//   const docs = await splitter.splitDocuments(pages);
//   console.log(`Split into ${docs.length} chunks`);

//   // 4. Generate embeddings in batches of 20
//   console.log(`Generating embeddings for ${docs.length} chunks...`);
//   const BATCH_SIZE = 20;
//   const allVectors: any[] = [];

//   for (let i = 0; i < docs.length; i += BATCH_SIZE) {
//     const batch = docs.slice(i, i + BATCH_SIZE);
//     const texts = batch.map((doc) => doc.pageContent);
//     const embeddings = await getEmbeddings(texts);

//     const batchVectors = batch
//       .map((doc, j) => {
//         const embedding = embeddings[j];
//         if (!embedding || embedding.length === 0) return null;
//         const safeId = `${file_key}_${i + j}`.replace(/[^a-zA-Z0-9_-]/g, "_");
//         return {
//           id: safeId,
//           values: embedding,
//           metadata: {
//             text: doc.pageContent,
//             pageNumber: doc.metadata?.loc?.pageNumber ?? 0,
//             file_key,
//             file_name,
//           },
//         };
//       })
//       .filter(Boolean) as any[];

//     allVectors.push(...batchVectors);
//     console.log(`Processed batch ${Math.floor(i / BATCH_SIZE) + 1}, total vectors: ${allVectors.length}`);
//   }

//   if (allVectors.length === 0) {
//     throw new Error("No valid embeddings were generated");
//   }

//   console.log("Sample vector:", JSON.stringify({
//     id: allVectors[0]?.id,
//     valuesLength: allVectors[0]?.values?.length,
//     firstValue: allVectors[0]?.values?.[0],
//   }));

//   // 5. Upsert into Pinecone via REST API
//   const UPSERT_BATCH_SIZE = 10;
//   const pineconeHost = "https://chatpdf-db-vgxfcpa.svc.aped-4627-b74a.pinecone.io";

//   for (let i = 0; i < allVectors.length; i += UPSERT_BATCH_SIZE) {
//     const upsertBatch = allVectors.slice(i, i + UPSERT_BATCH_SIZE);
//     console.log(`Upserting batch ${Math.floor(i / UPSERT_BATCH_SIZE) + 1}, size: ${upsertBatch.length}`);

//     const response = await fetch(`${pineconeHost}/vectors/upsert`, {
//       method: "POST",
//       headers: {
//         "Api-Key": process.env.PINECONE_API_KEY!,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({ vectors: upsertBatch }),
//     });

//     const result = await response.json();
//     console.log(`Batch ${Math.floor(i / UPSERT_BATCH_SIZE) + 1} result:`, JSON.stringify(result));

//     if (!response.ok) {
//       throw new Error(`Pinecone upsert failed: ${JSON.stringify(result)}`);
//     }
//   }

//   console.log("Successfully loaded into Pinecone");
//   return pages.length;
// }







//This code works 

import { downloadFromS3 } from "./s3-server";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import path from "path";
import { getEmbeddings } from "./embeddings";

type PDFPage = {
  pageContent: string;
  metadata: { loc: { pageNumber: number } };
};

export async function loadS3IntoPinecone(file_key: string, file_name: string) {
  // 1. Download PDF from S3
  console.log("downloading s3 into file system");
  const file_path = await downloadFromS3(file_key);
  if (!file_path) {
    throw new Error("Failed to download file from S3");
  }

  // 2. Load PDF into memory
  console.log("loading pdf into memory: " + file_path);
  const loader = new PDFLoader(file_path, {
    pdfjs: () =>
      import("pdfjs-dist/legacy/build/pdf.js").then((m: any) => {
        m.GlobalWorkerOptions.workerSrc = path.join(
          process.cwd(),
          "node_modules/pdfjs-dist/legacy/build/pdf.worker.js"
        );
        return m;
      }),
  });

  const pages = (await loader.load()) as PDFPage[];
  console.log(`PDF loaded with ${pages.length} pages`);

  // 3. Split pages into chunks
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  const docs = await splitter.splitDocuments(pages);
  console.log(`Split into ${docs.length} chunks`);

  // 4. Generate embeddings in batches of 20
  console.log(`Generating embeddings for ${docs.length} chunks...`);
  const BATCH_SIZE = 20;
  const allVectors: any[] = [];

  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    const batch = docs.slice(i, i + BATCH_SIZE);
    const texts = batch.map((doc) => doc.pageContent);
    const embeddings = await getEmbeddings(texts);

    const batchVectors = batch
      .map((doc, j) => {
        const embedding = embeddings[j];
        if (!embedding || embedding.length === 0) return null;
        const safeId = `${file_key}_${i + j}`.replace(/[^a-zA-Z0-9_-]/g, "_");
        return {
          id: safeId,
          values: embedding,
          metadata: {
            text: doc.pageContent,
            pageNumber: doc.metadata?.loc?.pageNumber ?? 0,
            file_key,
            file_name,
          },
        };
      })
      .filter(Boolean) as any[];

    allVectors.push(...batchVectors);
    console.log(`Processed batch ${Math.floor(i / BATCH_SIZE) + 1}, total vectors: ${allVectors.length}`);
  }

  // ✅ Check for dropped chunks
  console.log(`Total docs: ${docs.length}, Total vectors upserted: ${allVectors.length}`);

  if (allVectors.length === 0) {
    throw new Error("No valid embeddings were generated");
  }

  console.log("Sample vector:", JSON.stringify({
    id: allVectors[0]?.id,
    valuesLength: allVectors[0]?.values?.length,
    firstValue: allVectors[0]?.values?.[0],
  }));

  // 5. Upsert into Pinecone via REST API
  const UPSERT_BATCH_SIZE = 10;
  const pineconeHost = "https://chatpdf-db-vgxfcpa.svc.aped-4627-b74a.pinecone.io";

  for (let i = 0; i < allVectors.length; i += UPSERT_BATCH_SIZE) {
    const upsertBatch = allVectors.slice(i, i + UPSERT_BATCH_SIZE);
    console.log(`Upserting batch ${Math.floor(i / UPSERT_BATCH_SIZE) + 1}, size: ${upsertBatch.length}`);

    const response = await fetch(`${pineconeHost}/vectors/upsert`, {
      method: "POST",
      headers: {
        "Api-Key": process.env.PINECONE_API_KEY!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ vectors: upsertBatch }),
    });

    const result = await response.json();
    console.log(`Batch ${Math.floor(i / UPSERT_BATCH_SIZE) + 1} result:`, JSON.stringify(result));

    if (!response.ok) {
      throw new Error(`Pinecone upsert failed: ${JSON.stringify(result)}`);
    }
  }

  console.log("Successfully loaded into Pinecone");
  return pages.length;
}