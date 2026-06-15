// import { S3 } from "@aws-sdk/client-s3";
// import fs from "fs";
// import path from "path";
// impoer {Readable} from "stream";

// export async function downloadFromS3(file_key: string): Promise<string> {
//   return new Promise(async (resolve, reject) => {
//     try {
//       const s3 = new S3({
//         region: "ap-south-1",
//         credentials: {
//           accessKeyId: process.env.NEXT_PUBLIC_S3_ACCESS_KEY_ID!,
//           secretAccessKey: process.env.NEXT_PUBLIC_S3_SECRET_ACCESS_KEY!,
//         },
//       });
//       const params = {
//         Bucket: process.env.NEXT_PUBLIC_S3_BUCKET_NAME!,
//         Key: file_key,
//       };

//       const obj = await s3.getObject(params);
//       const tmpDir = "/tmp";
//       // Ensure /tmp directory exists , this is the solution for this error
//       if (!fs.existsSync(tmpDir)) {
//         fs.mkdirSync(tmpDir);
//       }
//       const file_name = path.join(tmpDir, `${Date.now().toString()}.pdf`);

//       if (obj.Body instanceof require("stream").Readable) {
//         const file = fs.createWriteStream(file_name);
//         file.on("open", function (fd) {
//           obj.Body?.pipe(file).on("finish", () => {
//             return resolve(file_name);
//           });
//         });
//         // obj.Body?.pipe(fs.createWriteStream(file_name));
//       }
//     } catch (error) {
//       console.error(error);
//       reject(error);
//       return null;
//     }
//   });
// }

// // downloadFromS3("uploads/1693568801787chongzhisheng_resume.pdf");


import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";
import { Readable } from "stream"; // ✅ proper import

export async function downloadFromS3(file_key: string): Promise<string | null> {
  try {
    const s3 = new S3Client({
      region: process.env.NEXT_PUBLIC_S3_REGION!,
      credentials: {
        accessKeyId: process.env.NEXT_PUBLIC_S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.NEXT_PUBLIC_S3_SECRET_ACCESS_KEY!,
      },
    });

    const params = {
      Bucket: process.env.NEXT_PUBLIC_S3_BUCKET_NAME!,
      Key: file_key,
    };

    const obj = await s3.send(new GetObjectCommand(params));

    const tmpDir = "/tmp";
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir);
    }

    const file_name = path.join(tmpDir, `${Date.now().toString()}.pdf`);

    // ✅ Fix - cast Body to Readable
    const body = obj.Body as Readable;

    await new Promise<void>((resolve, reject) => {
      const file = fs.createWriteStream(file_name);
      body.pipe(file);
      body.on("error", reject);       // ✅ error on readable
      file.on("finish", resolve);     // ✅ finish on writable
      file.on("error", reject);       // ✅ also handle write errors
    });

    console.log("Downloaded to", file_name);
    return file_name;

  } catch (error) {
    console.error(error);
    return null;
  }
}