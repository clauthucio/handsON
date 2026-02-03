import { DataSource } from 'typeorm';
import { config } from '../config/index';
import { Categoria } from '../entities/Categoria.js';
import { Produto } from '../entities/Produto.js';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.database,
  synchronize: true, // Em produção, use migrations
  logging: false,
  entities: [Categoria, Produto],
});
