import { MigrationInterface, QueryRunner } from "typeorm";

export class NormalId1778982802491 implements MigrationInterface {
    name = 'NormalId1778982802491'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "character_advances" DROP CONSTRAINT "PK_714aa19cafa0b409c47a064d750"`);
        await queryRunner.query(`ALTER TABLE "character_advances" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "character_advances" ADD "id" SERIAL NOT NULL`);
        await queryRunner.query(`ALTER TABLE "character_advances" ADD CONSTRAINT "PK_714aa19cafa0b409c47a064d750" PRIMARY KEY ("id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "character_advances" DROP CONSTRAINT "PK_714aa19cafa0b409c47a064d750"`);
        await queryRunner.query(`ALTER TABLE "character_advances" DROP COLUMN "id"`);
        await queryRunner.query(`ALTER TABLE "character_advances" ADD "id" uuid NOT NULL DEFAULT uuid_generate_v4()`);
        await queryRunner.query(`ALTER TABLE "character_advances" ADD CONSTRAINT "PK_714aa19cafa0b409c47a064d750" PRIMARY KEY ("id")`);
    }

}
