import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User';

@Entity('alerts')
export class Alert {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    message!: string;

    @Column({ default: false })
    isRead!: boolean;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'userId' })
    user!: User;

    @Column({ type: 'uuid' })
    userId!: string;

    @CreateDateColumn()
    createdAt!: Date;
}
