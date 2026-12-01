CREATE TYPE "RabCostKind" AS ENUM ('LEGACY', 'FIXED', 'NIDI', 'IUPTLS', 'SUKET_ESDM', 'TRANSPORT');

ALTER TABLE "RabDraft" ADD COLUMN "location" VARCHAR(160) NOT NULL DEFAULT '';

CREATE TABLE "RabWork" (
    "draftId" UUID NOT NULL,
    "position" INTEGER NOT NULL CHECK ("position" >= 0),
    "code" VARCHAR(32) NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    CONSTRAINT "RabWork_pkey" PRIMARY KEY ("draftId", "position"),
    CONSTRAINT "RabWork_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "RabDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

ALTER TABLE "RabItem"
    ADD COLUMN "kind" "RabCostKind" NOT NULL DEFAULT 'LEGACY',
    ADD COLUMN "workPosition" INTEGER,
    ADD COLUMN "code" VARCHAR(32),
    ADD CONSTRAINT "RabItem_work_fkey" FOREIGN KEY ("draftId", "workPosition") REFERENCES "RabWork"("draftId", "position") ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "RabItem_kind_work_check" CHECK (("kind" = 'FIXED') = ("workPosition" IS NOT NULL)),
    ADD CONSTRAINT "RabItem_kind_code_check" CHECK (("kind" IN ('FIXED', 'NIDI')) = ("code" IS NOT NULL));

ALTER TABLE "RabItem" ALTER COLUMN "kind" DROP DEFAULT;

CREATE UNIQUE INDEX "RabItem_variable_kind_key" ON "RabItem"("draftId", "kind")
    WHERE "kind" IN ('IUPTLS', 'SUKET_ESDM', 'TRANSPORT');
