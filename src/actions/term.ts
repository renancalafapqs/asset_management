"use server";

import prisma from "@/prisma/db";
import LoanTemplate from "@/components/email/loan";
import GiveBackTemplate from "@/components/email/giveback";
import { revalidatePath } from "next/cache";
import nodemailer from "nodemailer";
import { render } from "@react-email/render";

const transporter = nodemailer.createTransport({
  host: "smtp.office365.com",
  port: 587,
  secure: false, // STARTTLS
  auth: {
    user: "intranet@alpekpolyester.com", // Seu e-mail
    pass: "uTP56C!vvJN2VHIf", // Sua senha
  },
  tls: {
    rejectUnauthorized: true,
  },
});

export const sendEmail = async (id: string) => {
  const term = await prisma.term.findUnique({
    select: {
      id: true,
      signed: true,
      operation: true,
      signedAt: true,
      token: true,
      signedBy: {
        select: {
          name: true,
          email: true,
        },
      },
      subscriber: {
        select: {
          name: true,
          email: true,
        },
      },
      issuer: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      exchanges: {
        select: {
          id: true,
          loanDate: true,
          devDate: true,
          tickets: true,
          details: true,
          asset: {
            select: {
              identifier: true,
              serialnumber: true,
              contractItem: {
                select: {
                  description: true,
                },
              },
              assetModel: {
                select: {
                  brand: true,
                  model: true,
                },
              },
            },
          },
          department: {
            select: {
              name: true,
              initials: true,
              cc: true,
            },
          },
        },
      },
    },
    where: {
      id,
      signed: false,
    },
  });

  if (!term) throw new Error("Term not found");

  const subject =
    term.operation == "LOAN"
      ? "Termo de Empréstimo de Ativos"
      : "Termo de Devolução de Ativos";

  const html =
    term.operation == "LOAN"
      ? render(LoanTemplate(term), {
          pretty: true,
        })
      : render(GiveBackTemplate(term), {
          pretty: true,
        });

  console.log(subject);

  await transporter.verify();

  const info = await transporter.sendMail({
    from: "Assets Management <intranet@alpekpolyester.com>",
    to: term.subscriber.email,
    subject,
    html,
  });

  console.log(info);

  if (info.accepted.length > 0) {
    return {
      success: "O termo foi enviado com sucesso para o e-mail do assinante.",
    };
  } else {
    return {
      error: "Erro ao enviar o termo para o e-mail do assinante.",
    };
  }
};

export const signIn = async (id: string, subscriber: string) => {
  try {
    const termUpdated = await prisma.term.update({
      select: {
        id: true,
        signed: true,
        signedAt: true,
        operation: true,
        signedBy: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      where: {
        id,
      },
      data: {
        signed: true,
        signedAt: new Date(),
        signedBy: {
          connect: {
            id: subscriber,
          },
        },
      },
    });

    await prisma.exchange.updateMany({
      where: {
        terms: {
          some: {
            id,
          },
        },
      },
      data: {
        status: termUpdated.operation == "LOAN" ? "ACTIVE" : "FINISHED",
      },
    });

    revalidatePath("/admin/db/operations");

    return termUpdated;
  } catch (e) {
    return {
      error: "Erro ao assinar o termo.",
    };
  }
};

export const getTermByExchangeId = async (
  exchangeId: string,
  operation: "LOAN" | "RETURN"
) => {
  try {
    const term = await prisma.term.findFirst({
      select: {
        id: true,
        operation: true,
        signedAt: true,
        token: true,
        pdf: true,
      },
      where: {
        AND: [
          {
            exchanges: {
              some: {
                id: exchangeId,
              },
            },
          },
          {
            operation: operation,
          },
        ],
      },
    });
    return term;
  } catch (e) {
    return {
      error: "Erro ao obter o termo.",
    };
  }
};
