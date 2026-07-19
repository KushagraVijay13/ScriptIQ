import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const subject = formData.get("subject") as string;
    const grade = formData.get("grade") as string;
    const examType = formData.get("examType") as string;
    const totalMarks = parseInt(formData.get("totalMarks") as string) || 100;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp", "text/plain"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Only PDF, JPEG, PNG, WebP, and TXT are supported." },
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
    const os = require("os");
    const uploadDir = path.join(os.tmpdir(), "scriptiq-uploads");
    await mkdir(uploadDir, { recursive: true });

    const fileId = randomUUID();
    const ext = file.name.split(".").pop();
    const filePath = path.join(uploadDir, `${fileId}.${ext}`);
    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    return NextResponse.json({
      success: true,
      uploadId: fileId,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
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
