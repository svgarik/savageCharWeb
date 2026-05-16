import { MigrationInterface, QueryRunner } from "typeorm";

export class AddItemQuantity1778933662437 implements MigrationInterface {
    name = 'AddItemQuantity1778933662437'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "item_to_character" ADD "quantity" integer NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "item_to_character" DROP COLUMN "quantity"`);
    }

}
