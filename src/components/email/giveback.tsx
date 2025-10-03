import * as React from "react";

import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
  Heading,
} from "@react-email/components";

import type { TermPrint } from "@/prisma/types";

export default function GiveBackTemplate(term: TermPrint) {
  const baseUrl = 'https://assets-management.alpekpolyester.com'

  return (
    <Html>
      <Head />
      <Preview>Assets Management</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={coverSection}>
            <Section style={imageSection}>
              <Text style={logoText}>Assets Management</Text>
            </Section>
            <Section style={upperSection}>
              <Heading style={h1}>Bem-vindo</Heading>
              <Text style={mainText}>
                Olá {term.subscriber.name}, recolhemos alguns ativos que estavam sob sua responsabilidade e precisamos da sua confirmação.
              </Text>
              <Text style={mainText}>
                Para continuar com nosso processo interno, precisamos que você acesse o termo de uso neste link:
              </Text>
              <Section style={verificationSection}>
                <Link href={`${baseUrl}/terms/${term.id}?token=${term.token}`} style={link}>
                  Clique aqui para ler e em caso de acordo, assinar digitalmente os termos.
                </Link>
              </Section>

            </Section>
            <Hr />
            <Section style={lowerSection}>
              <Text style={cautionText}>
                Em caso de dúvidas, entre em contato com a TI Local.
              </Text>
            </Section>
          </Section>
          <Text style={footerText}>
            Assets Management &copy; {new Date().getFullYear()}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const main = {
  backgroundColor: "#fff",
  color: "#212121",
};

const container = {
  padding: "20px",
  margin: "0 auto",
  backgroundColor: "#eee",
};

const h1 = {
  color: "#333",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "20px",
  fontWeight: "bold",
  marginBottom: "15px",
};

const logoText = { ...h1, color: '#fff' }

const link = {
  color: "#2754C5",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "14px",
  textDecoration: "underline",
};

const text = {
  color: "#333",
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif",
  fontSize: "14px",
  margin: "24px 0",
};

const imageSection = {
  backgroundColor: "#252f3d",
  display: "flex",
  padding: "20px 0",
  alignItems: "center",
  justifyContent: "center",
};

const coverSection = { backgroundColor: "#fff" };

const upperSection = { padding: "25px 35px" };

const lowerSection = { padding: "25px 35px" };

const footerText = {
  ...text,
  fontSize: "12px",
  padding: "0 20px",
};


const verificationSection = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const mainText = { ...text, marginBottom: "14px" };

const cautionText = { ...text, margin: "0px" };
