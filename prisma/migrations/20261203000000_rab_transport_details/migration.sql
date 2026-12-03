BEGIN;

ALTER TABLE "RabItem" ADD COLUMN "remark" VARCHAR(200);

DROP INDEX "RabItem_variable_kind_key";
CREATE UNIQUE INDEX "RabItem_variable_kind_key" ON "RabItem"("draftId", "kind")
    WHERE "kind" IN ('IUPTLS', 'SUKET_ESDM');

COMMIT;
