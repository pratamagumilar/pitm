ALTER TYPE "RabStatus" ADD VALUE 'REVISION';

CREATE TABLE "Offer" (
    "id" UUID PRIMARY KEY,
    "draftId" UUID NOT NULL,
    "rabVersion" INTEGER NOT NULL,
    "creatorId" UUID NOT NULL REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "replacesId" UUID REFERENCES "Offer"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "content" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1 CHECK ("version" > 0),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "issuedAt" TIMESTAMP(3),
    "number" VARCHAR(80),
    "pdf" BYTEA,
    FOREIGN KEY ("draftId", "rabVersion") REFERENCES "RabSubmission"("draftId", "version") ON DELETE RESTRICT ON UPDATE CASCADE,
    CHECK (("issuedAt" IS NULL AND "number" IS NULL AND "pdf" IS NULL)
        OR ("issuedAt" IS NOT NULL AND "number" IS NOT NULL AND "pdf" IS NOT NULL))
);
CREATE UNIQUE INDEX "Offer_number_key" ON "Offer"("number");
CREATE INDEX "Offer_draftId_createdAt_id_idx" ON "Offer"("draftId", "createdAt" DESC, "id" DESC);

CREATE TABLE "OfferSequence" ("id" INTEGER PRIMARY KEY CHECK ("id" = 1), "last" INTEGER NOT NULL CHECK ("last" >= 0));
INSERT INTO "OfferSequence" ("id", "last") VALUES (1, 0);
