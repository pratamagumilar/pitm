CREATE TYPE "RabStatus" AS ENUM ('DRAFT', 'ON_REVIEW', 'APPROVED', 'REJECTED');
ALTER TABLE "RabDraft" ADD COLUMN "status" "RabStatus" NOT NULL DEFAULT 'DRAFT';

CREATE TABLE "RabSubmission" (
    "draftId" UUID NOT NULL REFERENCES "RabDraft"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decision" "RabStatus",
    "reviewerId" UUID REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    "decidedAt" TIMESTAMP(3),
    "reason" VARCHAR(2000),
    PRIMARY KEY ("draftId", "version"),
    CHECK (("decision" IS NULL AND "reviewerId" IS NULL AND "decidedAt" IS NULL AND "reason" IS NULL)
        OR ("decision" IS NOT NULL AND "decision" IN ('APPROVED', 'REJECTED') AND "reviewerId" IS NOT NULL AND "decidedAt" IS NOT NULL)),
    CHECK ("reason" IS NULL OR "decision" = 'REJECTED')
);

CREATE INDEX "RabSubmission_decision_submittedAt_draftId_version_idx" ON "RabSubmission"("decision", "submittedAt", "draftId", "version");
