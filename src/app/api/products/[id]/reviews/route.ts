import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { handleApiError } from "@/lib/api-error";
import { auth } from "@/lib/auth";

/**
 * GET /api/products/[id]/reviews
 * Returns reviews for a product
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const reviews = await prisma.productReview.findMany({
      where: { productId: id },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({ items: reviews });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * POST /api/products/[id]/reviews
 * Submit a rating/review for a product
 * Body: { rating: number (1-5), comment?: string }
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session?.user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const { rating, comment } = body;

    if (!rating || rating < 1 || rating > 5 || !Number.isInteger(rating)) {
      return NextResponse.json(
        { error: "Rating must be an integer between 1 and 5" },
        { status: 400 }
      );
    }

    // Check if product exists
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Check if user already reviewed this product
    const existing = await prisma.productReview.findUnique({
      where: { userId_productId: { userId: session.user.id, productId: id } },
    });

    if (existing) {
      // Update existing review
      const review = await prisma.productReview.update({
        where: { id: existing.id },
        data: { rating, comment: comment || null },
      });

      // Recalculate average rating
      await recalculateRating(id);

      return NextResponse.json(review);
    }

    // Create new review
    const review = await prisma.productReview.create({
      data: {
        rating,
        comment: comment || null,
        userId: session.user.id,
        productId: id,
      },
    });

    // Recalculate average rating
    await recalculateRating(id);

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

async function recalculateRating(productId: string) {
  const stats = await prisma.productReview.aggregate({
    where: { productId },
    _avg: { rating: true },
    _count: true,
  });

  await prisma.product.update({
    where: { id: productId },
    data: {
      rating: stats._avg.rating ?? 0,
      reviewCount: stats._count,
    },
  });
}
