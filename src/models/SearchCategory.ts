import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index } from 'typeorm';

@Entity('search_categories')
export class SearchCategory {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    @Index()
    name!: string;

    @Column()
    icon!: string;

    @Column({ type: 'int', default: 0 })
    itemCount!: number;

    @Column({ type: 'int', default: 0 })
    followerCount!: number;

    @Column('jsonb', { default: [] })
    images!: string[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
