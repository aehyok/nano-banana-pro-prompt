import fs from "fs";
import path from "path";
import { insertImageBatch, closeDatabase } from "../lib/db";

// 扩展类型定义以包含type字段
interface NbpJsonItem {
  id: string;
  p_id: string;
  type: string;
  created_at: string;
  data: {
    value: string;
    fileList?: Array<{
      url: string;
      name: string;
    }>;
  };
}

async function downloadImageAsBase64(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString("base64");

    // Detect MIME type from URL or use default
    const mimeType = url.match(/\.(png|jpg|jpeg|gif|webp)$/i)?.[1] || "jpg";
    const dataUri = `data:image/${mimeType};base64,${base64}`;

    return dataUri;
  } catch (error) {
    console.error(`Error downloading image from ${url}:`, error);
    throw error;
  }
}

async function seed() {
  console.log("🌱 Starting optimized seed with prompt-image pairing...\n");

  const nbpPath = path.join(process.cwd(), "nbp.json");

  // Read nbp.json
  console.log("📖 Reading nbp.json...");
  const jsonData = fs.readFileSync(nbpPath, "utf-8");
  const items: NbpJsonItem[] = JSON.parse(jsonData);
  console.log(`✅ Found ${items.length} total items\n`);

  // Build a map of ID -> item for quick lookup
  const itemMap = new Map<string, NbpJsonItem>();
  items.forEach((item) => itemMap.set(item.id, item));

  // Find all AI-generated images (type 2)
  console.log("🔍 Finding AI-generated images and their prompts...");
  const generatedImageItems = items.filter((item) => {
    const value = item.data.value || "";
    return (
      item.type === "2" &&
      (value.startsWith("http://") || value.startsWith("https://"))
    );
  });
  console.log(`✅ Found ${generatedImageItems.length} AI-generated images\n`);

  // Process items
  console.log("🖼️  Downloading images with prompts...");
  const processedItems: Array<{
    value: string;
    imageBase64: string;
    originalUrl: string | null;
  }> = [];
  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < generatedImageItems.length; i++) {
    const imageItem = generatedImageItems[i];
    const imageUrl = imageItem.data.value;

    // Find the parent prompt (type 1) using p_id
    const promptItem = itemMap.get(imageItem.p_id);
    let promptText = "";

    if (promptItem && promptItem.type === "1") {
      promptText = promptItem.data.value || "[No prompt]";
    } else {
      promptText = `AI Generated Image #${i + 1}`;
    }

    try {
      console.log(
        `📥 [${i + 1}/${generatedImageItems.length}] Downloading image...`
      );
      console.log(`   📝 Prompt preview: ${promptText.substring(0, 80)}...`);

      const imageBase64 = await downloadImageAsBase64(imageUrl);

      processedItems.push({
        value: promptText,
        imageBase64,
        originalUrl: imageUrl,
      });

      successCount++;
      console.log(`✅ [${i + 1}/${generatedImageItems.length}] Success\n`);
    } catch (error) {
      failCount++;
      console.error(
        `❌ [${i + 1}/${generatedImageItems.length}] Failed:`,
        error instanceof Error ? error.message : error
      );
    }
  }

  // Insert into database
  console.log("\n💾 Inserting data into database...");
  try {
    insertImageBatch(processedItems);
    console.log(`✅ Inserted ${processedItems.length} records into database\n`);
  } catch (error) {
    console.error("❌ Database insertion failed:", error);
    process.exit(1);
  }

  // Summary
  console.log("📊 Summary:");
  console.log(`   Total items in nbp.json: ${items.length}`);
  console.log(`   AI-generated images found: ${generatedImageItems.length}`);
  console.log(`   ✅ Successfully imported: ${successCount}`);
  console.log(`   ❌ Failed: ${failCount}`);
  console.log(`\n💡 Note: Each image is paired with its original prompt!`);
  console.log("🎉 Seed completed!");

  closeDatabase();
}

seed().catch((error) => {
  console.error("💥 Seed failed:", error);
  closeDatabase();
  process.exit(1);
});
