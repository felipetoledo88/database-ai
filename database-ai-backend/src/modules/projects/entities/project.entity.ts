import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { Connection } from '../../connections/entities/connection.entity';
import { Conversation } from '../../chat/entities/conversation.entity';

export type AIProvider = 'claude' | 'openai';

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'varchar', default: 'claude' })
  aiProvider: AIProvider;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToOne(() => Connection, (connection) => connection.project, {
    cascade: true,
    eager: true,
  })
  connection: Connection;

  @OneToMany(() => Conversation, (conversation) => conversation.project)
  conversations: Conversation[];
}
