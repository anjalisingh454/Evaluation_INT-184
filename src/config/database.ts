import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { User } from '../models/User';
import { AuctionItem } from '../models/AuctionItem';
import { AuctionHouse } from '../models/AuctionHouse';
import { Bid } from '../models/Bid';
import { SavedItem } from '../models/SavedItem';
import { FeaturedAuction } from '../models/FeaturedAuction';
import { SearchCategory } from '../models/SearchCategory';

dotenv.config();

export const AppDataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'livebid',
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    logging: process.env.DB_LOGGING === 'true',
    entities: [
        User,
        AuctionItem,
        AuctionHouse,
        Bid,
        SavedItem,
        FeaturedAuction,
        SearchCategory
    ],
    migrations: [`${__dirname}/../migrations/*.{ts,js}`],
    subscribers: [],
});
