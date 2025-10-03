const mysql = require("mysql2");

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
  password: "rootpassword",
  database: "pontoinformatizado",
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
  const roomPath = path.join('/home/rogeriol/workspace/projects/assets-management/backup/rooms.json');
  const roomsData = readJsonFile(roomPath);


  // Usar a função para ler o JSON
  const departmentPath = path.join('/home/rogeriol/workspace/projects/assets-management/backup/departments.json');
  const departmentsData = readJsonFile(departmentPath);

  try {
    const rows = await new Promise((resolve, reject) => {
      const sql = `
      SELECT e.identifier, e.rooms_id, d.date as devDate, d.requestid as devRequestId, d.urldocument as devUrlDocument, d.comments as devComments, l.*
      FROM equipments e
      JOIN loans l ON e.id = l.equipments_id
      LEFT JOIN devolutions d ON l.id = d.loans_id
      WHERE d.loans_id IS NOT NULL;
    `;

      connection.query(sql, (err, rows) => {
        if (err) reject(err);
        resolve(rows);
      });
    });

    console.log("Consulta executada com sucesso.");
    let ignored = {};

    for (const row of rows) {

      console.log(row);

      const room_id = roomsData[row.rooms_id.toString()]; // Converte o número x para string para acessar a chave correta
      const department_id = departmentsData[row.departments_id.toString()];

      if (!department_id) {
        ignored[row.id] = {
          reason: 'Department not found',
          data: row
        };
        continue;
      }

      let exchangeGroupId = generateRandomString();

      if (row.urldocument) {
        let parts = row.urldocument.split('.'); // Divide a string em partes separadas pelo ponto
        parts.pop(); // Remove a última parte (a extensão)
        exchangeGroupId = parts.join('.'); // Junta as partes de volta, sem a extensão
      }

      const asset = await prisma.asset.findUnique({
        where: {
          identifier: row.identifier
        }
      })

      if (!asset) {
        ignored[row.id] = {
          reason: 'Asset not found',
          data: row
        };
        continue;
      }

      const dbusers = await new Promise((resolve, reject) => {
        const sql = `
          SELECT u.*
          FROM dbusers u
          WHERE username = '${row.username}';
        `;


        connection.query(sql, (err, dbusers) => {
          if (err) reject(err);
          resolve(dbusers);
        });
      });

      let subscriber_id = 'clx1866x80000c9mk9ueo1cdl';

      if (!dbusers.length || !dbusers[0].email) {

        console.log(`Usuário ${row.username} não encontrado.`);

        const existSubscriber = await prisma.subscriber.findFirst({
          where: {
            email: row.username.toLowerCase() + '@alpekpolyester.com'
          }
        });

        if (!existSubscriber) {
          console.log(`Criando o usuário ${row.username}...`);
          const createdSubscriber = await prisma.subscriber.create({
            data: {
              name: row.username.toLowerCase(),
              email: row.username.toLowerCase() + '@alpekpolyester.com',
              status: "DISABLED",
              customer: {
                connect: {
                  id: "clwkk2ebt0004add436i5i9g0"
                }
              }
            }
          });
          subscriber_id = createdSubscriber.id;
        } else {
          console.log(`Usuário ${row.username} encontrado.`);
          subscriber_id = existSubscriber.id;
        }
      } else {

        const subscriber = await prisma.subscriber.findFirst({
          where: {
            email: dbusers[0].email
          }
        });


        if (subscriber) {
          subscriber_id = subscriber.id;
        }

      }

      const createdExchange = await prisma.exchange.create({
        data: {
          status: "FINISHED",
          tickets: {
            create: [
              {
                ticket: row.requestid ?? 'empty',
                type: "LOAN",
              },
              {
                ticket: row.devRequestId ?? 'empty',
                type: "RETURN", // Ajuste conforme necessário
              }
            ]
          },
          loanDate: row.date,
          devDate: row.devDate,
          critical: row.critical == 'Y',
          shared: row.shared == 'Y',
          details: row.comments + ' / ' + row.devComments,
          exchangeGroupId,
          room: {
            connect: {
              id: room_id
            }
          },
          contract: {
            connect: {
              id: "clwkjtlp80004oamjqrmpe50q"
            }
          },
          department: {
            connect: {
              id: department_id
            }
          },
          asset: {
            connect: {
              id: asset.id
            }
          },
          subscriber: {
            connect: {
              id: subscriber_id
            }
          },
          terms: {
            create: [{
              operation: "LOAN",
              signed: true,
              signedBy: {
                connect: {
                  id: subscriber_id
                }
              },
              subscriber: {
                connect: {
                  id: subscriber_id
                }
              },
              pdf: row.urldocument ?? generateRandomString(25) + '.pdf'
            }, {
              operation: "RETURN",
              signed: true,
              signedBy: {
                connect: {
                  id: subscriber_id
                }
              },
              subscriber: {
                connect: {
                  id: subscriber_id
                }
              },
              pdf: row.devUrlDocument ?? generateRandomString(25) + '.pdf'
            }]
          }
        }
      });


      // Mapear o ID original com o ID do Prisma no objeto de mapeamento
      idMapping[row.id] = createdExchange.id;

    }

    // Escrever o mapeamento em um arquivo JSON
    fs.writeFileSync('exchanges_devs.json', JSON.stringify(idMapping, null, 2));
    fs.writeFileSync('exchanges_dev_ignoreds.json', JSON.stringify(ignored, null, 2));


    console.log('Mapeamento de IDs criado:', idMapping);
  } catch (error) {
    console.error("Erro ao executar consulta:", error);
  }
};


seedData();
