"use client";
import { DrizzleChat } from "@/lib/db/schema";
import Link from "next/link";
import React from "react";
import { Button } from "./ui/button";
import { MessageCircle, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  chats: DrizzleChat[];
  chatId: number;
  isPro: boolean;
};

const ChatSideBar = ({ chats, chatId }: Props) => {
  return (
    // CHANGED: removed old commented code, h-screen fills full height always
    <div className="w-full h-screen overflow-y-auto p-4 text-gray-200 bg-gray-900 flex flex-col">

      <Link href="/">
        <Button className="w-full border-dashed border-white border">
          <PlusCircle className="mr-2 w-4 h-4" />
          New Chat
        </Button>
      </Link>

      {/* CHANGED: flex-1 so chat list takes all remaining space */}
      <div className="flex-1 overflow-y-auto pb-20 flex flex-col gap-2 mt-4">
        {chats.map((chat) => (
          <Link key={chat.id} href={`/chat/${chat.id}`}>
            <div className={cn("rounded-lg p-3 text-slate-300 flex items-center", {
              "bg-blue-600 text-white": chat.id === chatId,
              "hover:text-white": chat.id !== chatId,
            })}>
              <MessageCircle className="mr-2" />
              <p className="w-full text-sm truncate">
                {chat.pdfName}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* CHANGED: mt-auto always pins footer to bottom */}
      <div className="mt-auto pt-4">
        <div className="flex items-center gap-2 text-sm text-slate-500 flex-wrap">
          <Link href="/">Home</Link>
          <Link href="/">Source</Link>
        </div>
      </div>

    </div>
  );
};

export default ChatSideBar;