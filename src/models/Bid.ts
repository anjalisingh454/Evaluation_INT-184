import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, Index, JoinColumn } from 'typeorm';
import { User } from './User';
import { AuctionItem } from './AuctionItem';

export enum BidStatus {
    ACTIVE = 'active',
    OUTBID = 'outbid',
    WINNING = 'winning',
    WON = 'won',
    LOST = 'lost'
}

@Entity('bids')
export class Bid {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column('decimal', { precision: 12, scale: 2 })
    amount!: number;

    @Column('decimal', { precision: 12, scale: 2, nullable: true })
    maxBid?: number;

    @Column({
        type: 'enum',
        enum: BidStatus,
        default: BidStatus.ACTIVE
    })
    @Index()
    status!: BidStatus;

    @ManyToOne(() => User, (user) => user.bids)
    @JoinColumn({ name: 'userId' })
    user!: User;

    @Column({ type: 'uuid' })
    @Index()
    userId!: string;

    @ManyToOne(() => AuctionItem, (item) => item.bids)
    @JoinColumn({ name: 'itemId' })
    item!: AuctionItem;

    @Column({ type: 'uuid' })
    @Index()
    itemId!: string;

    @CreateDateColumn()
    @Index()
    placedAt!: Date;
}
