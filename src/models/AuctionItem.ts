import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, VersionColumn, Index, JoinColumn } from 'typeorm';
import { AuctionHouse } from './AuctionHouse';
import { Bid } from './Bid';
import { SavedItem } from './SavedItem';
import { User } from './User';

export enum AuctionStatus {
    UPCOMING = 'upcoming',
    LIVE = 'live',
    ENDED = 'ended',
    SOLD = 'sold'
}

@Entity('auction_items')
export class AuctionItem {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    @Index()
    title!: string;

    @Column()
    @Index()
    category!: string;

    @Column('text')
    description!: string;

    @Column('text', { nullable: true })
    conditionReport?: string;

    @Column('text', { nullable: true })
    shippingInfo?: string;

    @Column('jsonb', { default: [] })
    images!: string[];

    @Column('decimal', { precision: 12, scale: 2, nullable: true })
    estimateLow?: number;

    @Column('decimal', { precision: 12, scale: 2, nullable: true })
    estimateHigh?: number;

    @Column('decimal', { precision: 12, scale: 2 })
    startingPrice!: number;

    @Column('decimal', { precision: 12, scale: 2, nullable: true })
    @Index()
    currentBid?: number;

    @Column({ type: 'int', default: 0 })
    bidCount!: number;

    @Column({ default: 'USD' })
    currency!: string;

    @Column({ unique: true })
    lotNumber!: string;

    @Column({ default: false })
    @Index()
    featured!: boolean;

    @Column({
        type: 'enum',
        enum: AuctionStatus,
        default: AuctionStatus.UPCOMING
    })
    @Index()
    status!: AuctionStatus;

    @Column({ type: 'timestamp', nullable: true })
    startTime?: Date;

    @Column({ type: 'timestamp' })
    @Index()
    endTime!: Date;

    @ManyToOne(() => User, { nullable: true })
    @JoinColumn({ name: 'winnerId' })
    winner?: User;

    @Column({ type: 'uuid', nullable: true })
    winnerId?: string;

    @ManyToOne(() => AuctionHouse, (house) => house.items)
    @JoinColumn({ name: 'auctionHouseId' })
    auctionHouse!: AuctionHouse;

    @Column({ type: 'uuid' })
    auctionHouseId!: string;

    @OneToMany(() => Bid, (bid) => bid.item)
    bids!: Bid[];

    @OneToMany(() => SavedItem, (savedItem) => savedItem.item)
    savedItems!: SavedItem[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @VersionColumn()
    version!: number;
}
