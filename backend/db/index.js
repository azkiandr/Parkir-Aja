import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { drizzle as drizzleMysql } from 'drizzle-orm/mysql2';
import { Pool } from 'pg';
import mysql from 'mysql2/promise';
import * as pgSchema from './schema.js';
import * as mysqlSchema from './mysql-schema.js';

export const IS_MYSQL = (process.env.DB_CLIENT || '').toLowerCase() === 'mysql';

export function formatDbTimestamp(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (!IS_MYSQL) {
    return d.toISOString();
  }
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function createPool() {
  if (IS_MYSQL) {
    if (!globalThis._mysqlPool) {
      const connection = process.env.MYSQL_URL
        ? (() => {
            const url = new URL(process.env.MYSQL_URL);
            return {
              host: url.hostname,
              port: Number(url.port || 3306),
              user: decodeURIComponent(url.username),
              password: decodeURIComponent(url.password),
              database: decodeURIComponent(url.pathname.replace(/^\//, '')),
              ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
            };
          })()
        : {
        host: process.env.MYSQL_HOST || '127.0.0.1',
        port: Number(process.env.MYSQL_PORT || 3306),
        user: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        database: process.env.MYSQL_DATABASE || 'PROJECT',
        ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
          };
      globalThis._mysqlPool = mysql.createPool(
        {
          ...connection,
          waitForConnections: true,
          connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 3),
        },
      );
    }
    return globalThis._mysqlPool;
  }

  if (!globalThis._postgresPool) {
    globalThis._postgresPool = new Pool({
      host: process.env.SQL_HOST,
      user: process.env.SQL_USER,
      password: process.env.SQL_PASSWORD,
      database: process.env.SQL_DB_NAME,
      max: 10,
      connectionTimeoutMillis: 15000,
    });

    globalThis._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return globalThis._postgresPool;
}

export const pool = createPool();
export const schema = IS_MYSQL ? mysqlSchema : pgSchema;
export const db = IS_MYSQL
  ? drizzleMysql(pool, { schema: mysqlSchema, mode: 'default' })
  : drizzlePg(pool, { schema: pgSchema });
