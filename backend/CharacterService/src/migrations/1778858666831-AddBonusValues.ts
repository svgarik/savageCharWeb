import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBonusValues1778858666831 implements MigrationInterface {
    name = 'AddBonusValues1778858666831'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "character" ADD "agilityBonus" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "character" ADD "smartsBonus" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "character" ADD "spiritBonus" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "character" ADD "strenghtBonus" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "character" ADD "vigorBonus" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "skill" ADD "description" character varying NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE "skill_to_character" ADD "bonus" integer NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "skill_to_character" DROP COLUMN "bonus"`);
        await queryRunner.query(`ALTER TABLE "skill" DROP COLUMN "description"`);
        await queryRunner.query(`ALTER TABLE "character" DROP COLUMN "vigorBonus"`);
        await queryRunner.query(`ALTER TABLE "character" DROP COLUMN "strenghtBonus"`);
        await queryRunner.query(`ALTER TABLE "character" DROP COLUMN "spiritBonus"`);
        await queryRunner.query(`ALTER TABLE "character" DROP COLUMN "smartsBonus"`);
        await queryRunner.query(`ALTER TABLE "character" DROP COLUMN "agilityBonus"`);
    }

}
