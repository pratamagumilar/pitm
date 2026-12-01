CREATE TYPE "Role" AS ENUM ('ADMIN', 'OPERASIONAL', 'DIREKSI');

CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'ADMIN',
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RabDraft" (
    "id" UUID NOT NULL,
    "creatorId" UUID NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "notes" VARCHAR(2000) NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1 CHECK ("version" > 0),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RabDraft_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RabItem" (
    "draftId" UUID NOT NULL,
    "position" INTEGER NOT NULL CHECK ("position" >= 0),
    "name" VARCHAR(200) NOT NULL,
    "unit" VARCHAR(32) NOT NULL,
    "quantity" DECIMAL(12,3) CHECK ("quantity" >= 0),
    "unitPrice" DECIMAL(15,0) CHECK ("unitPrice" >= 0),
    CONSTRAINT "RabItem_pkey" PRIMARY KEY ("draftId", "position")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "RabDraft_creatorId_createdAt_id_idx" ON "RabDraft"("creatorId", "createdAt" DESC, "id" DESC);

ALTER TABLE "RabDraft" ADD CONSTRAINT "RabDraft_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "RabItem" ADD CONSTRAINT "RabItem_draftId_fkey" FOREIGN KEY ("draftId") REFERENCES "RabDraft"("id") ON DELETE CASCADE ON UPDATE CASCADE;
