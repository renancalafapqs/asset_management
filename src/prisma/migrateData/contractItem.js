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


const seedData = async () => {
  let idMapping = {}; // Objeto para mapear os IDs originais com os IDs do Prisma

  try {
    const rows = await new Promise((resolve, reject) => {
      connection.query("SELECT * FROM contractitems", (err, rows) => {
        if (err) reject(err);
        resolve(rows);
      });
    });

    console.log("Consulta executada com sucesso.");

    for (const row of rows) {
      if (row.migrado == 'Y') {
        // Criar o departamento no Prisma e obter o ID gerado
        const createdData = await prisma.contractItem.create({
          data: {
            status: "ACTIVE",
            description: row.description,
            icon: "computer",
            rv: row.weight / 30,
            contract: {
              connect: {
                id: "clwkjtlp80004oamjqrmpe50q"
              }
            },
            contractItemType: {
              connect: {
                id: row.contractItemType
              }
            },
            gracePeriod: false,
            discount: false
          },
        });

        // Mapear o ID original com o ID do Prisma no objeto de mapeamento
        idMapping[row.id] = createdData.id;
      }
    }

    // Escrever o mapeamento em um arquivo JSON
    fs.writeFileSync('contractItems_2.json', JSON.stringify(idMapping, null, 2));

    console.log('Mapeamento de IDs criado:', idMapping);
  } catch (error) {
    console.error("Erro ao executar consulta:", error);
  }
};


seedData();
