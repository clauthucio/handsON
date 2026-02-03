import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Produto } from './Produto.js';

@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  nome!: string;

  @Column({ type: 'text', nullable: true })
  descricao?: string;

  @CreateDateColumn()
  dataCriacao!: Date;

  @UpdateDateColumn()
  dataAtualizacao!: Date;

  @OneToMany(() => Produto, (produto) => produto.categoria, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  produtos?: Produto[];
}
