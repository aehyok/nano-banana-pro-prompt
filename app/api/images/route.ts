import { NextResponse } from "next/server";
import { getAllImages } from "@/lib/db";

export async function GET() {
  try {
    const images = getAllImages();

    return NextResponse.json({
      success: true,
      data: images,
      total: images.length,
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch images" },
      { status: 500 }
    );
  }
}
