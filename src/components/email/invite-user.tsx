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

const baseUrl = 'https://assets-management.alpekpolyester.com';

interface InviteUserTemplateProps {
  name: String;
  email: String;
}

const application_name = process.env.APPLICATION_NAME ?? ''

export const InviteUserTemplate = ({ name, email }: InviteUserTemplateProps) => (
  <Html>
    <Head />
    <Preview>{application_name} - Convite</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={coverSection}>
          <Section style={imageSection}>
            <Text style={logoText}>{application_name.toUpperCase()}</Text>
          </Section>
          <Section style={upperSection}>
            <Heading style={h1}>Bem-vindo</Heading>
            <Text style={mainText}>
              Olá {name} ({email}), você foi convidado a se juntar a nossa aplicação de Gerenciamento de Ativos!
            </Text>
            <Text style={mainText}>
              Para acessar a aplicação, você precisa se autenticar em um dos nossos provedores, pode utilizar este link abaixo:
            </Text>
            <Section style={verificationSection}>
              <Link href={`${baseUrl}/auth/login`} style={link}>
                Clique aqui para completar seu cadastro
              </Link>
            </Section>

          </Section>
          <Hr />
          <Section style={lowerSection}>
            <Text style={cautionText}>
              Se você não solicitou este convite, por favor, ignore este e-mail.
            </Text>
          </Section>
        </Section>
        <Text style={footerText}>
          {application_name} &copy; {new Date().getFullYear()}
        </Text>
      </Container>
    </Body>
  </Html>
);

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
