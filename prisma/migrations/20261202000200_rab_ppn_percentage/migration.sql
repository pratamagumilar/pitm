-- Preserve values previously entered as nominal Rupiah; they are not percentages.
ALTER TABLE "RabDraft" RENAME COLUMN "ppn" TO "legacyPpn";
ALTER TABLE "RabDraft" ADD COLUMN "ppn" DECIMAL(5,2) CHECK ("ppn" >= 0 AND "ppn" <= 100);
