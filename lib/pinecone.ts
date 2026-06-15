import { Pinecone } from "@pinecone-database/pinecone";
import { downloadFromS3 } from "./s3-server";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import path from "path";

export const getPineconeClient = () => {
  return new Pinecone({
    apiKey: process.env.PINECONE_API_KEY!,
  });
};

type PDFPage = {
  pageContent: string;
  metadata: {
    loc: { pageNumber: number };
  };
};

export async function loadS3IntoPinecone(file_key: string) {
  console.log("downloading s3 into file system");
  const file_name = await downloadFromS3(file_key);
  if (!file_name) {
    throw new Error("Failed to download file from S3");
  }
  console.log("loading pdf into memory" + file_name);

  const loader = new PDFLoader(file_name, {
    pdfjs: () =>
      // @ts-ignore
      import("pdfjs-dist/legacy/build/pdf.js").then((m) => {
        m.GlobalWorkerOptions.workerSrc = path.join(
          process.cwd(),
          "node_modules/pdfjs-dist/legacy/build/pdf.worker.js"
        );
        return m;
      }),
  });

  const pages = (await loader.load()) as PDFPage[];
  console.log("total pages:", pages.length);
console.log("first page full:", JSON.stringify(pages[0], null, 2));
return pages;
}