import { aiService } from "@/lib/ai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const documentText = body?.documentText;

    if (typeof documentText !== "string" || documentText.trim().length === 0) {
      return NextResponse.json(
        { error: "documentText is required and must be a non-empty string." },
        { status: 400 },
      );
    }

    const review = await aiService.generateDocumentReview(documentText);

    return NextResponse.json({
      result: review.content,
      source: review.source,
      warning: review.warning,
    });
  } catch (error) {
    console.error("Review API error:", error);
    return NextResponse.json(
      { error: "Something went wrong while reviewing the document." },
      { status: 500 },
    );
  }
}
