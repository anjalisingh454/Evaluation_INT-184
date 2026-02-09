import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBalanceAndWinner1700000000001 implements MigrationInterface {
    name = 'AddBalanceAndWinner1700000000001'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "balance" numeric(12,2) NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "auction_items" ADD "winnerId" uuid`);
        await queryRunner.query(`ALTER TABLE "auction_items" ADD CONSTRAINT "FK_auction_items_winnerId" FOREIGN KEY ("winnerId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auction_items" DROP CONSTRAINT "FK_auction_items_winnerId"`);
        await queryRunner.query(`ALTER TABLE "auction_items" DROP COLUMN "winnerId"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "balance"`);
    }

}
