const { Sequelize } = require('sequelize');
require('dotenv').config();

const dbHost = process.env.DB_HOST || 'localhost';
const databaseUrl = process.env.DATABASE_URL;
const isTiDB =
    dbHost.includes('tidbcloud.com') ||
    (typeof databaseUrl === 'string' && databaseUrl.includes('tidbcloud.com'));

const useSSL =
    process.env.DB_SSL === 'true' ||
    (process.env.DB_SSL !== 'false' && (isTiDB || process.env.NODE_ENV === 'production'));

const dbPort = process.env.DB_PORT
    ? Number(process.env.DB_PORT)
    : (isTiDB ? 4000 : 3306);

const baseOptions = {
    dialect: 'mysql',
    logging: false,
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    },
    ...(useSSL && {
        dialectOptions: {
            ssl: {
                minVersion: 'TLSv1.2',
                rejectUnauthorized: true
            }
        }
    })
};

const sequelize = databaseUrl
    ? new Sequelize(databaseUrl, baseOptions)
    : new Sequelize(
        process.env.DB_NAME || 'tpvtc_website',
        process.env.DB_USER || 'root',
        process.env.DB_PASSWORD || '',
        {
            host: dbHost,
            port: dbPort,
            ...baseOptions
        }
    );

const connectDB = async () => {
    try {
        await sequelize.authenticate();
        console.log('MySQL connected via Sequelize');
    } catch (err) {
        console.error('Sequelize connection error:', err);
    }
};

module.exports = { sequelize, connectDB };
