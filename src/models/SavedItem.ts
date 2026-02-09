import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn, Index, Unique } from 'typeorm';
import { User } from './User';
import { AuctionItem } from './AuctionItem';

@Entity('saved_items')
@Unique(['userId', 'itemId'])
export class SavedItem {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @ManyToOne(() => User, (user) => user.savedItems)
    @JoinColumn({ name: 'userId' })
    user!: User;

    @Column({ type: 'uuid' })
    @Index()
    userId!: string;

    @ManyToOne(() => AuctionItem, (item) => item.savedItems)
    @JoinColumn({ name: 'itemId' })
    item!: AuctionItem;

    @Column({ type: 'uuid' })
    @Index()
    itemId!: string;

    @CreateDateColumn()
    savedAt!: Date;
}
