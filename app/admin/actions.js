// app/actions.js
"use server";

import { writeFile as fsWriteFile } from 'fs/promises';
import { join } from 'path';

export async function uploadProductImage(formData) {
  try {
    const file = formData.get('file');
    if (!file) {
      throw new Error("No file provided");
    }

    // Convert the file into a Node.js Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Define where to save the file (e.g., in the public folder)
    const filename = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    const path = join(process.cwd(), 'public', filename);

    // Save the file to your project's disk
    await fsWriteFile(path, buffer);
    
    // Return the public URL path that the browser can load
    return `${filename}`;
  } catch (error) {
    console.error("Server upload error:", error);
    throw new Error("Failed to upload file to server.");
  }
}