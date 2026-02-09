import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1700000000000 implements MigrationInterface {
    name = 'InitialSchema1700000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Auction Houses
        await queryRunner.query(`CREATE TABLE "auction_houses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "logo" character varying, "location" character varying, "rating" numeric(3,1) NOT NULL DEFAULT '0', "reviewCount" integer NOT NULL DEFAULT '0', "description" text, "website" character varying, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_auction_houses_id" PRIMARY KEY ("id"))`);

        // Users
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('user', 'admin', 'auctioneer')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "email" character varying NOT NULL, "username" character varying, "passwordHash" character varying NOT NULL, "fullName" character varying NOT NULL, "phone" character varying, "avatarUrl" character varying, "role" "public"."users_role_enum" NOT NULL DEFAULT 'user', "isVerified" boolean NOT NULL DEFAULT false, "isApprovedBidder" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "version" integer NOT NULL, CONSTRAINT "UQ_users_email" UNIQUE ("email"), CONSTRAINT "UQ_users_username" UNIQUE ("username"), CONSTRAINT "PK_users_id" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_users_email" ON "users" ("email")`);
        await queryRunner.query(`CREATE INDEX "IDX_users_username" ON "users" ("username")`);

        // Search Categories
        await queryRunner.query(`CREATE TABLE "search_categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "icon" character varying NOT NULL, "itemCount" integer NOT NULL DEFAULT '0', "followerCount" integer NOT NULL DEFAULT '0', "images" jsonb NOT NULL DEFAULT '[]', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_search_categories_name" UNIQUE ("name"), CONSTRAINT "PK_search_categories_id" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_search_categories_name" ON "search_categories" ("name")`);

        // Featured Auctions
        await queryRunner.query(`CREATE TABLE "featured_auctions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "auctionHouseId" uuid NOT NULL, "date" TIMESTAMP NOT NULL, "location" character varying NOT NULL, "lotCount" integer NOT NULL, "images" jsonb NOT NULL DEFAULT '[]', "description" text, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_featured_auctions_id" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "featured_auctions" ADD CONSTRAINT "FK_featured_auctions_auctionHouseId" FOREIGN KEY ("auctionHouseId") REFERENCES "auction_houses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);

        // Auction Items
        await queryRunner.query(`CREATE TYPE "public"."auction_items_status_enum" AS ENUM('upcoming', 'live', 'ended', 'sold')`);
        await queryRunner.query(`CREATE TABLE "auction_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "category" character varying NOT NULL, "description" text NOT NULL, "conditionReport" text, "shippingInfo" text, "images" jsonb NOT NULL DEFAULT '[]', "estimateLow" numeric(12,2), "estimateHigh" numeric(12,2), "startingPrice" numeric(12,2) NOT NULL, "currentBid" numeric(12,2), "bidCount" integer NOT NULL DEFAULT '0', "currency" character varying NOT NULL DEFAULT 'USD', "lotNumber" character varying NOT NULL, "featured" boolean NOT NULL DEFAULT false, "status" "public"."auction_items_status_enum" NOT NULL DEFAULT 'upcoming', "startTime" TIMESTAMP, "endTime" TIMESTAMP NOT NULL, "auctionHouseId" uuid NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "version" integer NOT NULL, CONSTRAINT "UQ_auction_items_lotNumber" UNIQUE ("lotNumber"), CONSTRAINT "PK_auction_items_id" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_auction_items_title" ON "auction_items" ("title")`);
        await queryRunner.query(`CREATE INDEX "IDX_auction_items_category" ON "auction_items" ("category")`);
        await queryRunner.query(`CREATE INDEX "IDX_auction_items_currentBid" ON "auction_items" ("currentBid")`);
        await queryRunner.query(`CREATE INDEX "IDX_auction_items_featured" ON "auction_items" ("featured")`);
        await queryRunner.query(`CREATE INDEX "IDX_auction_items_status" ON "auction_items" ("status")`);
        await queryRunner.query(`CREATE INDEX "IDX_auction_items_endTime" ON "auction_items" ("endTime")`);
        await queryRunner.query(`ALTER TABLE "auction_items" ADD CONSTRAINT "FK_auction_items_auctionHouseId" FOREIGN KEY ("auctionHouseId") REFERENCES "auction_houses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);

        // Bids
        await queryRunner.query(`CREATE TYPE "public"."bids_status_enum" AS ENUM('active', 'outbid', 'winning', 'won', 'lost')`);
        await queryRunner.query(`CREATE TABLE "bids" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "amount" numeric(12,2) NOT NULL, "maxBid" numeric(12,2), "status" "public"."bids_status_enum" NOT NULL DEFAULT 'active', "userId" uuid NOT NULL, "itemId" uuid NOT NULL, "placedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_bids_id" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_bids_status" ON "bids" ("status")`);
        await queryRunner.query(`CREATE INDEX "IDX_bids_userId" ON "bids" ("userId")`);
        await queryRunner.query(`CREATE INDEX "IDX_bids_itemId" ON "bids" ("itemId")`);
        await queryRunner.query(`CREATE INDEX "IDX_bids_placedAt" ON "bids" ("placedAt")`);
        await queryRunner.query(`ALTER TABLE "bids" ADD CONSTRAINT "FK_bids_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "bids" ADD CONSTRAINT "FK_bids_itemId" FOREIGN KEY ("itemId") REFERENCES "auction_items"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);

        // Saved Items
        await queryRunner.query(`CREATE TABLE "saved_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "userId" uuid NOT NULL, "itemId" uuid NOT NULL, "savedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_saved_items_userId_itemId" UNIQUE ("userId", "itemId"), CONSTRAINT "PK_saved_items_id" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_saved_items_userId" ON "saved_items" ("userId")`);
        await queryRunner.query(`CREATE INDEX "IDX_saved_items_itemId" ON "saved_items" ("itemId")`);
        await queryRunner.query(`ALTER TABLE "saved_items" ADD CONSTRAINT "FK_saved_items_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "saved_items" ADD CONSTRAINT "FK_saved_items_itemId" FOREIGN KEY ("itemId") REFERENCES "auction_items"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "saved_items"`);
        await queryRunner.query(`DROP TABLE "bids"`);
        await queryRunner.query(`DROP TYPE "public"."bids_status_enum"`);
        await queryRunner.query(`DROP TABLE "auction_items"`);
        await queryRunner.query(`DROP TYPE "public"."auction_items_status_enum"`);
        await queryRunner.query(`DROP TABLE "featured_auctions"`);
        await queryRunner.query(`DROP TABLE "search_categories"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`DROP TABLE "auction_houses"`);
    }

}
