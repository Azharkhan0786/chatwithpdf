// "use client";
// import { Inbox, Loader2 } from "lucide-react";
// import React from "react";
// import { useDropzone } from "react-dropzone";
// import { uploadToS3 } from "@/lib/s3";
// import { useMutation } from "@tanstack/react-query";
// import axios from "axios";
// import { toast } from "react-hot-toast";

// const FileUpload = () => {
//   const [uploading, setUploading] = React.useState(false);
//   const { mutate, isLoading } = useMutation({
//     mutationFn: async ({
//       file_key,
//       file_name,
//     }: {
//       file_key: string;
//       file_name: string;
//     }) => {
//       const response = await axios.post("/api/create-chat", {
//         file_key,
//         file_name,
//       });
//       return response.data;
//     },
//   });
//   const { getRootProps, getInputProps } = useDropzone({
//     accept: {
//       "application/pdf": [".pdf"],
//     },
//     maxFiles: 1,
//     onDrop: async (acceptedFiles) => {
//       console.log(acceptedFiles);
//       const file = acceptedFiles[0];
//       if (file.size > 10 * 1024 * 1024) {
//         // file is larger than 10mb
//         toast.error("file too large");
//         alert("File is larger than 10mb");
//         return;
//       }

//       try {
//         setUploading(true);
//         const data = await uploadToS3(file);
//         console.log("data", data);
//         if (!data.file_key || !data.file_name) {
//           toast.error("File upload failed");
//           return;
//         }

//         mutate(data, {
//           onSuccess: (data) => {
//             console.log(data);
//             toast.success("Chat created successfully");
//           },
//           onError: (error) => {
//             console.log(error);
//             toast.error("An error occurred while creating the chat.");
//           },
//         });
//       } catch (error) {
//         console.log(error);
//       } finally {
//         setUploading(false);
//       }
//     },
//   });
//   return (
//     <div className="p-2 bg-white rounded-xl">
//       <div
//         {...getRootProps({
//           className:
//             "border-dashed border-2 rounded-xl cursor-pointer bg-gray-50 py-8 flex justify-center items-center flex-col",
//         })}
//       >
//         <input {...getInputProps()} />
//         {uploading || isLoading ? (
//           <>
//             {/* loading state */}
//             <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
//             <p className="mt-2 text-sm text-slate-400">
//               Spilling Tea to GPT...
//             </p>
//           </>
//         ) : (
//           <>
//             <Inbox className="w-10 h-10 text-blue-500" />
//             <p className="mt-2 text-sm text-slate-400">Drop PDF Here</p>
//           </>
//         )}
//       </div>
//     </div>
//   );
// };

// export default FileUpload;


"use client";
import { uploadToS3 } from "@/lib/s3";
import { useMutation } from "@tanstack/react-query";
import { Inbox, Loader2 } from "lucide-react";
import React from "react";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";

// https://github.com/aws/aws-sdk-js-v3/issues/4126

const FileUpload = () => {
  const router = useRouter();
  const [uploading, setUploading] = React.useState(false);
  const { mutate, isLoading } = useMutation({
    mutationFn: async ({
      file_key,
      file_name,
    }: {
      file_key: string;
      file_name: string;
    }) => {
      const response = await axios.post("/api/create-chat", {
        file_key,
        file_name,
      });
      return response.data;
    },
  });

  const { getRootProps, getInputProps } = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    // disable the dropzone while uploading or when the mutation is loading
    disabled: uploading || isLoading,
    onDrop: async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (file.size > 10 * 1024 * 1024) {
        // bigger than 10mb!
        toast.error("File too large");
        return;
      }

      try {
        setUploading(true);
        const data = await uploadToS3(file);
        console.log("meow", data);
        if (!data?.file_key || !data.file_name) {
          toast.error("Something went wrong");
          return;
        }
        mutate(data, {
          onSuccess: ({ chat_id }) => {
            toast.success("Chat created!");
            router.push(`/chat/${chat_id}`);
          },
          onError: (err) => {
            toast.error("Error creating chat");
            console.error(err);
          },
        });
      } catch (error) {
        console.log(error);
      } finally {
        setUploading(false);
      }
    },
  });
  const isDisabled = uploading || isLoading;

  return (
    <div className="p-2 bg-white rounded-xl">
      <div
        {...getRootProps({
          className: `border-dashed border-2 rounded-xl bg-gray-50 py-8 flex justify-center items-center flex-col transition-opacity duration-150 ${
            isDisabled ? "opacity-60 cursor-not-allowed pointer-events-none" : "cursor-pointer"
          }`,
          "aria-disabled": isDisabled,
        })}
      >
        <input {...getInputProps()} />
        {uploading || isLoading ? (
          <>
            {/* loading state */}
            <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
            <p className="mt-2 text-sm text-slate-400">
              Spilling Tea to GPT...
            </p>
          </>
        ) : (
          <>
            <Inbox className="w-10 h-10 text-blue-500" />
            <p className="mt-2 text-sm text-slate-400">Drop PDF Here</p>
          </>
        )}
      </div>
    </div>
  );
};

export default FileUpload;