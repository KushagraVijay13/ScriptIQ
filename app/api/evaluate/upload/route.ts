import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import os from "os";
import path from "path";
import { randomUUID } from "crypto";

const MIME_TO_EXT: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "text/plain": "txt",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

const EXT_TO_MIME: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  txt: "text/plain",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const rawExt = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "";
    const resolvedType = file.type || EXT_TO_MIME[rawExt] || "";

    // Validate file type
    if (!MIME_TO_EXT[resolvedType]) {
      return NextResponse.json(
        { error: "Invalid file type. Only PDF, JPEG, PNG, WebP, DOCX, and TXT are supported." },
        { status: 400 }
      );
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File too large. Maximum size is 10MB." },
        { status: 400 }
      );
    }

    // Save file temporarily
    const uploadDir = path.join(os.tmpdir(), "scriptiq-uploads");
    await mkdir(uploadDir, { recursive: true });

    const fileId = randomUUID();
    const ext = EXT_TO_MIME[rawExt] ? rawExt : MIME_TO_EXT[resolvedType];
    const filePath = path.join(uploadDir, `${fileId}.${ext}`);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    const inlineFile =
      buffer.length <= 2_800_000
        ? { data: buffer.toString("base64"), mimeType: resolvedType, ext }
        : undefined;

    return NextResponse.json({
      success: true,
      uploadId: fileId,
      fileName: file.name,
      fileType: resolvedType,
      fileSize: file.size,
      inlineFile,
      message: "File uploaded successfully. Call /api/evaluate/process to start evaluation.",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}
