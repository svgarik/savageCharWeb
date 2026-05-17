import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAdvancesHistory1778981449135 implements MigrationInterface {
    name = 'AddAdvancesHistory1778981449135'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "character_advances" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "characterId" integer NOT NULL, "advanceNumber" integer NOT NULL, "note" text NOT NULL DEFAULT '', CONSTRAINT "UQ_fac53525e71355971cc59725e82" UNIQUE ("characterId", "advanceNumber"), CONSTRAINT "PK_714aa19cafa0b409c47a064d750" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "character" ALTER COLUMN "parry" SET DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "character" ALTER COLUMN "toughness" SET DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "character_advances" ADD CONSTRAINT "FK_4361b4a925aa65977c20d8060a1" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "character_advances" DROP CONSTRAINT "FK_4361b4a925aa65977c20d8060a1"`);
        await queryRunner.query(`ALTER TABLE "character" ALTER COLUMN "toughness" SET DEFAULT '4'`);
        await queryRunner.query(`ALTER TABLE "character" ALTER COLUMN "parry" SET DEFAULT '2'`);
        await queryRunner.query(`DROP TABLE "character_advances"`);
    }

}
