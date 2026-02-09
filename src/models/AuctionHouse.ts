import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { AuctionItem } from './AuctionItem';

@Entity('auction_houses')
export class AuctionHouse {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    name!: string;

    @Column({ nullable: true })
    logo?: string;

    @Column({ nullable: true })
    location?: string;

    @Column('decimal', { precision: 3, scale: 1, default: 0 })
    rating!: number;

    @Column({ type: 'int', default: 0 })
    reviewCount!: number;

    @Column({ type: 'text', nullable: true })
    description?: string;

    @Column({ nullable: true })
    website?: string;

    @OneToMany(() => AuctionItem, (item) => item.auctionHouse)
    items!: AuctionItem[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
