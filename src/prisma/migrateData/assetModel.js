const mysql = require("mysql");

// Importar o Prisma Client
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

const path = require('path');



// Função para ler o JSON do arquivo
function readJsonFile(filePath) {
  try {
    // Ler o conteúdo do arquivo
    const data = fs.readFileSync(filePath, 'utf8');
    // Parsear o conteúdo como JSON
    return JSON.parse(data);
  } catch (err) {
    console.error(`Erro ao ler o arquivo JSON: ${err}`);
    return null;
  }
}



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

  // Usar a função para ler o JSON
  // const filePath = path.join('/home/rogeriol/workspace/assets-management/buildings.json');
  // const jsonData = readJsonFile(filePath);

  try {
    const rows = await new Promise((resolve, reject) => {
      connection.query("SELECT * FROM models", (err, rows) => {
        if (err) reject(err);
        resolve(rows);
      });
    });

    console.log("Consulta executada com sucesso.");

    for (const row of rows) {
      if (true) {
        // const building_id = jsonData[row.building_id.toString()]; // Converte o número x para string para acessar a chave correta
        // console.log(building_id, row);
        console.log(row.brand, row.model, row.id);
        // Criar o departamento no Prisma e obter o ID gerado
        const createdData = await prisma.assetModel.create({
          data: {
            brand: row.brand,
            model: row.model,
            contractItem: {
              connect: {
                id: row.update_by
              }
            }
          },
        });

        // Mapear o ID original com o ID do Prisma no objeto de mapeamento
        idMapping[row.id] = createdData.id;
      }
    }

    // Escrever o mapeamento em um arquivo JSON
    fs.writeFileSync('asset_models.json', JSON.stringify(idMapping, null, 2));

    console.log('Mapeamento de IDs criado:', idMapping);
  } catch (error) {
    console.error("Erro ao executar consulta:", error);
  }
};


seedData();
