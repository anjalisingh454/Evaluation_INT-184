import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany, VersionColumn, Index } from 'typeorm';
import { Bid } from './Bid';
import { SavedItem } from './SavedItem';

export enum UserRole {
    USER = 'user',
    ADMIN = 'admin',
    AUCTIONEER = 'auctioneer'
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    @Index()
    email!: string;

    @Column({ unique: true, nullable: true })
    @Index()
    username!: string;

    @Column({ select: false })
    passwordHash!: string;

    @Column()
    fullName!: string;

    @Column({ nullable: true })
    phone?: string;

    @Column({ nullable: true })
    avatarUrl?: string;

    @Column({
        type: 'enum',
        enum: UserRole,
        default: UserRole.USER
    })
    role!: UserRole;

    @Column({ default: false })
    isVerified!: boolean;

    @Column({ default: false })
    isApprovedBidder!: boolean;

    @Column('decimal', { precision: 12, scale: 2, default: 0 })
    balance!: number;

    @OneToMany(() => Bid, (bid) => bid.user)
    bids!: Bid[];

    @OneToMany(() => SavedItem, (savedItem) => savedItem.user)
    savedItems!: SavedItem[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @VersionColumn()
    version!: number;
}
