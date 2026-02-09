import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AuctionHouse } from './AuctionHouse';

@Entity('featured_auctions')
export class FeaturedAuction {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    title!: string;

    @ManyToOne(() => AuctionHouse)
    @JoinColumn({ name: 'auctionHouseId' })
    auctionHouse!: AuctionHouse;

    @Column({ type: 'uuid' })
    auctionHouseId!: string;

    @Column({ type: 'timestamp' })
    date!: Date;

    @Column()
    location!: string;

    @Column({ type: 'int' })
    lotCount!: number;

    @Column('jsonb', { default: [] })
    images!: string[];

    @Column({ type: 'text', nullable: true })
    description?: string;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
