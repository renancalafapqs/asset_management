import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import fs from "node:fs/promises";
import { createId } from "@paralleldrive/cuid2";
import prisma from "@/prisma/db";
import { auth } from "@/auth";

async function updateExchangeStatus(termId: string) {
    // Atualiza o status de 'LONOTSIGNED' para 'ACTIVE'
    const updateLoanSigned = await prisma.exchange.updateMany({
      where: {
        terms: {
          some: {
            id: termId,
          },
        },
        status: 'LONOTSIGNED',
      },
      data: {
        status: 'ACTIVE',
      },
    });
  
    // Atualiza o status de 'RTNOTSIGNED' para 'FINISHED'
    const updateReturnSigned = await prisma.exchange.updateMany({
      where: {
        terms: {
          some: {
            id: termId,
          },
        },
        status: 'RTNOTSIGNED',
      },
      data: {
        status: 'FINISHED',
      },
    });
  
    return {
      updatedLoanSigned: updateLoanSigned.count,
      updatedReturnSigned: updateReturnSigned.count,
    };
  }

export async function POST(req: Request) {
  try {

    const formData = await req.formData();

    const file = formData.get("file") as File;
    const termId = formData.get("termId") as string;
    const subscriberId = formData.get("subscriberId") as string;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    const filename = `${createId()}_${termId}.pdf`;
    await fs.writeFile(`./public/uploads/terms/${filename}`, buffer);


    const term = await prisma.term.update({
      where: { id: termId },
      data: {
        pdf: `/uploads/terms/${filename}`,
        signed: true,
        signedAt: new Date(),
        signedBy: {
          connect: {
            id: subscriberId,
          },
        },
      },
    });

    await updateExchangeStatus(term.id);

    revalidatePath("/admin/db/operations");

    return NextResponse.json({ status: "success" });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ status: "fail", error: e });
  }
}
