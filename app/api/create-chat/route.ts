// import { NextRequest, NextResponse } from "next/server";
// import { auth } from "@clerk/nextjs/server";
// import { db } from "@/lib/db";
// import { chats } from "@/lib/db/schema";
// import { getS3Url } from "@/lib/s3";
// import { loadS3IntoPinecone } from "@/lib/pinecone";

// export async function POST(req: NextRequest) {
//   try {
//     const { userId } = await auth();

//     if (!userId) {
//       return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//     }

//     const body = await req.json();
//     const { file_key, file_name } = body;
//     console.log("Received file_key:", file_key);
//     console.log("Received file_name:", file_name);
//     const pages=await loadS3IntoPinecone(file_key, file_name);
//     console.log("Loaded pages into Pinecone:", pages);


//     if (!file_key || !file_name) {
//       return NextResponse.json(
//         { error: "file_key and file_name are required" },
//         { status: 400 },
//       );
//     }

//     const pdf_url = getS3Url(file_key);

//     const response = await db
//       .insert(chats)
//       .values({
//         fileKey: file_key,
//         pdfName: file_name,
//         pdfUrl: pdf_url,
//         userId,
//       })
//       .returning();

//     return NextResponse.json(response[0], { status: 200 });
//   } catch (error) {
//     console.error("Error creating chat:", error);
//     return NextResponse.json(
//       { error: "Internal server error" },
//       { status: 500 },
//     );
//   }
// }


import { db } from "@/lib/db";
import { chats } from "@/lib/db/schema";
import { loadS3IntoPinecone } from "@/lib/pinecone";
import { getS3Url } from "@/lib/s3";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// /api/create-chat
export async function POST(req: Request, res: Response) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { file_key, file_name } = body;
    console.log(file_key, file_name);
    await loadS3IntoPinecone(file_key);
    const chat_id = await db
      .insert(chats)
      .values({
        fileKey: file_key,
        pdfName: file_name,
        pdfUrl: getS3Url(file_key),
        userId,
      })
      .returning({
        insertedId: chats.id,
      });

    return NextResponse.json(
      {
        chat_id: chat_id[0].insertedId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "internal server error" },
      { status: 500 }
    );
  }
}