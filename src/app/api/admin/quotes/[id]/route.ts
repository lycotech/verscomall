import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { quoteStatusUpdateSchema } from "@/lib/validation/quote";

type RouteParams = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = quoteStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const quote = await prisma.quoteRequest
    .update({ where: { id }, data: { status: parsed.data.status } })
    .catch(() => null);

  if (!quote) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ quote });
}
