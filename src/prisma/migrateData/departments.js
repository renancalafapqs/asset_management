const mysql = require("mysql");
// Importar o Prisma Client
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

// Criar uma instância do Prisma Client
const prisma = new PrismaClient();

// Configurações de conexão com o banco de dados
const connection = mysql.createConnection({
  host: "127.0.0.1",
  port: 3307,
  user: "root",
  password: "Rogerio@@91",
  database: "assets",
});

// Conectar ao banco de dados
connection.connect((err) => {
  if (err) {
    console.error("Erro ao conectar:", err);
    return;
  }
  console.log("Conectado ao banco de dados MySQL.");
});

const seedDepartments = async () => {
  let idMapping = {}; // Objeto para mapear os IDs originais com os IDs do Prisma
  
  try {
    const rows = await new Promise((resolve, reject) => {
      connection.query("SELECT * FROM departments", (err, rows) => {
        if (err) reject(err);
        resolve(rows);
      });
    });

    console.log("Consulta executada com sucesso.");

    for (const row of rows) {
      if (row.active) {
        // Criar o departamento no Prisma e obter o ID gerado
        const createdDepartment = await prisma.department.create({
          data: {
            cc: row.cc,
            initials: row.initials,
            name: row.description
          },
        });

        // Mapear o ID original com o ID do Prisma no objeto de mapeamento
        idMapping[row.id] = createdDepartment.id;
      }
    }

    // Escrever o mapeamento em um arquivo JSON
    fs.writeFileSync('departments.json', JSON.stringify(idMapping, null, 2));

    console.log('Mapeamento de IDs criado:', idMapping);
  } catch (error) {
    console.error("Erro ao executar consulta:", error);
  }
};


seedDepartments();
