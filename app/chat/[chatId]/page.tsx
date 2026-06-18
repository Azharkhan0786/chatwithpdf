// import { auth } from "@clerk/nextjs/server";
// import React from "react";
// import { redirect } from "next/navigation";
// import { db } from "@/lib/db";
// import { chats } from "@/lib/db/schema";
// import { eq } from "drizzle-orm";
// import ChatSideBar from "@/components/ChatSideBar";
// import PDFViewer from "@/components/PDFViewer";
// import ChatComponent from "@/components/ChatComponent";

// type Props = {
//   params: Promise<{
//     chatId: string;
//   }>;
// };

// const ChatPage = async ({ params }: Props) => {
//   const { chatId } = await params;
//   const { userId } = await auth();
//   if (!userId) {
//     return redirect("/sign-in");
//   }
//   const _chats = await db.select().from(chats).where(eq(chats.userId, userId));
//   if (!_chats) {
//     return redirect("/");
//   }
//   if (!_chats.find((chat) => chat.id === parseInt(chatId))) {
//     return redirect("/");
//   }

//   const currentChat = _chats.find((chat) => chat.id === parseInt(chatId));

//   return (
//     <div className="flex max-h-screen ">
//       {/* //chat sidebar */}
//       <div className="flex-[1] max-w-xs">
//         <ChatSideBar chats={_chats} chatId={parseInt(chatId)} />
//       </div>

//       {/* pdf viewer */}
//       <div className="max-h-screen p-4  flex-5">
//         <PDFViewer pdf_url={currentChat?.pdfUrl || ""} />{" "}
//       </div>
//       {/* chat component */}
//       <div className="flex border-l-4 border-l-slate-200">
//         <ChatComponent />
//       </div>
//     </div>
//   );
// };

// export default ChatPage;


import { auth } from "@clerk/nextjs/server";
import React from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { chats } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import ChatSideBar from "@/components/ChatSideBar";
import PDFViewer from "@/components/PDFViewer";
import ChatComponent from "@/components/ChatComponent";

type Props = {
  params: Promise<{
    chatId: string;
  }>;
};

const ChatPage = async ({ params }: Props) => {
  const { chatId } = await params;
  const { userId } = await auth();
  if (!userId) {
    return redirect("/sign-in");
  }
  const _chats = await db.select().from(chats).where(eq(chats.userId, userId));
  if (!_chats) {
    return redirect("/");
  }
  if (!_chats.find((chat) => chat.id === parseInt(chatId))) {
    return redirect("/");
  }

  const currentChat = _chats.find((chat) => chat.id === parseInt(chatId));

  return (
    // CHANGED: h-screen overflow-hidden instead of max-h-screen
   <div className="flex h-screen overflow-hidden">
  
  {/* CHANGED: w-52 (208px) instead of w-64 to give more space to PDF */}
  <div className="w-52 flex-shrink-0">
    <ChatSideBar chats={_chats} chatId={parseInt(chatId)} />
  </div>

  {/* PDF gets all remaining space - no change needed here */}
  <div className="flex-1 min-w-0 overflow-scroll">
    <PDFViewer pdf_url={currentChat?.pdfUrl ?? ""} />
  </div>

  {/* CHANGED: w-72 (288px) instead of w-96 to give more space to PDF */}
  <div className="w-72 flex-shrink-0 border-l-4 border-l-slate-200 overflow-y-auto">
    <ChatComponent chatId={parseInt(chatId)} />
  </div>

</div>
  );
};

export default ChatPage;