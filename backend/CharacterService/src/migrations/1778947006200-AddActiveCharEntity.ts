import { MigrationInterface, QueryRunner } from "typeorm";

export class AddActiveCharEntity1778947006200 implements MigrationInterface {
    name = 'AddActiveCharEntity1778947006200'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "effect_to_character" DROP CONSTRAINT "FK_0594efaf3e0e6034b90d6807e8b"`);
        await queryRunner.query(`ALTER TABLE "effect_to_character" DROP CONSTRAINT "FK_1147f87d266007e45969f6ed2d4"`);
        await queryRunner.query(`ALTER TABLE "item_to_character" DROP CONSTRAINT "FK_80d538a08d5641e2cfc8457a2a7"`);
        await queryRunner.query(`ALTER TABLE "item_to_character" DROP CONSTRAINT "FK_2bd1bc1205df1cb6e3513e27619"`);
        await queryRunner.query(`ALTER TABLE "skill_to_character" DROP CONSTRAINT "FK_d33180195f5bb8fe00d49cb8ab4"`);
        await queryRunner.query(`ALTER TABLE "skill_to_character" DROP CONSTRAINT "FK_7af8ae4eff4273b76f9646a90af"`);
        await queryRunner.query(`CREATE TABLE "edge_to_character" ("id" SERIAL NOT NULL, "active" boolean NOT NULL DEFAULT true, "edgeId" integer NOT NULL, "characterId" integer NOT NULL, CONSTRAINT "PK_ebb01a122aacbb545e74492129c" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "effect_to_character" ADD "active" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "effect_to_character" ADD CONSTRAINT "FK_0594efaf3e0e6034b90d6807e8b" FOREIGN KEY ("effectId") REFERENCES "effect"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "effect_to_character" ADD CONSTRAINT "FK_1147f87d266007e45969f6ed2d4" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "item_to_character" ADD CONSTRAINT "FK_80d538a08d5641e2cfc8457a2a7" FOREIGN KEY ("itemId") REFERENCES "item"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "item_to_character" ADD CONSTRAINT "FK_2bd1bc1205df1cb6e3513e27619" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "edge_to_character" ADD CONSTRAINT "FK_8014e1f9a0d60b1e62a7065ed75" FOREIGN KEY ("edgeId") REFERENCES "edge"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "edge_to_character" ADD CONSTRAINT "FK_c07b73e01f83a39b5da5dc1b98e" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "skill_to_character" ADD CONSTRAINT "FK_d33180195f5bb8fe00d49cb8ab4" FOREIGN KEY ("skillId") REFERENCES "skill"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "skill_to_character" ADD CONSTRAINT "FK_7af8ae4eff4273b76f9646a90af" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "skill_to_character" DROP CONSTRAINT "FK_7af8ae4eff4273b76f9646a90af"`);
        await queryRunner.query(`ALTER TABLE "skill_to_character" DROP CONSTRAINT "FK_d33180195f5bb8fe00d49cb8ab4"`);
        await queryRunner.query(`ALTER TABLE "edge_to_character" DROP CONSTRAINT "FK_c07b73e01f83a39b5da5dc1b98e"`);
        await queryRunner.query(`ALTER TABLE "edge_to_character" DROP CONSTRAINT "FK_8014e1f9a0d60b1e62a7065ed75"`);
        await queryRunner.query(`ALTER TABLE "item_to_character" DROP CONSTRAINT "FK_2bd1bc1205df1cb6e3513e27619"`);
        await queryRunner.query(`ALTER TABLE "item_to_character" DROP CONSTRAINT "FK_80d538a08d5641e2cfc8457a2a7"`);
        await queryRunner.query(`ALTER TABLE "effect_to_character" DROP CONSTRAINT "FK_1147f87d266007e45969f6ed2d4"`);
        await queryRunner.query(`ALTER TABLE "effect_to_character" DROP CONSTRAINT "FK_0594efaf3e0e6034b90d6807e8b"`);
        await queryRunner.query(`ALTER TABLE "effect_to_character" DROP COLUMN "active"`);
        await queryRunner.query(`DROP TABLE "edge_to_character"`);
        await queryRunner.query(`ALTER TABLE "skill_to_character" ADD CONSTRAINT "FK_7af8ae4eff4273b76f9646a90af" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "skill_to_character" ADD CONSTRAINT "FK_d33180195f5bb8fe00d49cb8ab4" FOREIGN KEY ("skillId") REFERENCES "skill"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "item_to_character" ADD CONSTRAINT "FK_2bd1bc1205df1cb6e3513e27619" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "item_to_character" ADD CONSTRAINT "FK_80d538a08d5641e2cfc8457a2a7" FOREIGN KEY ("itemId") REFERENCES "item"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "effect_to_character" ADD CONSTRAINT "FK_1147f87d266007e45969f6ed2d4" FOREIGN KEY ("characterId") REFERENCES "character"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "effect_to_character" ADD CONSTRAINT "FK_0594efaf3e0e6034b90d6807e8b" FOREIGN KEY ("effectId") REFERENCES "effect"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
