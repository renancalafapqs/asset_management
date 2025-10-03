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

function generateRandomString(length = 10) {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charactersLength);
    result += characters[randomIndex];
  }
  return result;
}


const seedData = async () => {
  let idMapping = {}; // Objeto para mapear os IDs originais com os IDs do Prisma

  // Usar a função para ler o JSON

  try {
    const rows = await new Promise((resolve, reject) => {
      const sql = `
      SELECT e.*, m.new_id
      FROM equipments e
      JOIN loans l ON e.id = l.equipments_id
      LEFT JOIN devolutions d ON l.id = d.loans_id
      LEFT JOIN models m ON m.id = e.models_id
      WHERE d.loans_id IS NOT NULL AND e.status <> 'I';
    `;

      connection.query(sql, (err, rows) => {
        if (err) reject(err);
        resolve(rows);
      });
    });

    console.log("Consulta executada com sucesso.");
    let identifiers = [];
    let ignored = {};

    for (const row of rows) {

      if (!identifiers.includes(row.identifier)) {

        identifiers.push(row.identifier);

        console.log(row);

        const assetModel = await prisma.assetModel.findUnique({
          where: {
            id: row.new_id
          },
          select: {
            contractItem: {
              select: {
                id: true
              }
            }
          }
        });

        const existAsset = await prisma.asset.findFirst({
          where: {
            identifier: row.identifier
          }
        })

        if (!existAsset) {
          // Criar o departamento no Prisma e obter o ID gerado
          const createdData = await prisma.asset.create({
            data: {
              identifier: row.identifier,
              serialnumber: row.serialnumber ?? generateRandomString(),
              registeredIn: row.initialdate,
              firstLoanIn: row.firstdate,
              details: row.comments,
              contract: {
                connect: {
                  id: "clwkjtlp80004oamjqrmpe50q"
                }
              },
              assetModel: {
                connect: {
                  id: row.new_id
                }
              },
              contractItem: {
                connect: {
                  id: assetModel.contractItem.id
                }
              }
            },
          });

          // Mapear o ID original com o ID do Prisma no objeto de mapeamento
          idMapping[row.id] = createdData.id;
        }
      } else {
        ignored[row.identifier] = {
          reason: 'Identifier already exists',
          row: row
        }
      }
    }

    // Escrever o mapeamento em um arquivo JSON
    fs.writeFileSync('assets_dev.json', JSON.stringify(idMapping, null, 2));
    fs.writeFileSync('assets_dev_ignored.json', JSON.stringify(ignored, null, 2));


    console.log('Mapeamento de IDs criado:', idMapping);
  } catch (error) {
    console.error("Erro ao executar consulta:", error);
  }
};


seedData();
