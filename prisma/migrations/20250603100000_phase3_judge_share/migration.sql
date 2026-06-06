-- AlterTable
ALTER TABLE "Comparison" ADD COLUMN "shareToken" TEXT,
ADD COLUMN "isPublic" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE UNIQUE INDEX "Comparison_shareToken_key" ON "Comparison"("shareToken");

-- CreateTable
CREATE TABLE "AIJudgement" (
    "id" TEXT NOT NULL,
    "comparisonId" TEXT NOT NULL,
    "winnerProvider" TEXT NOT NULL,
    "winnerModel" TEXT NOT NULL,
    "score" DECIMAL(4,2) NOT NULL,
    "reasoning" TEXT NOT NULL,
    "rankings" JSONB NOT NULL,
    "judgeModel" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AIJudgement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ManualSelection" (
    "id" TEXT NOT NULL,
    "comparisonId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ManualSelection_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AIJudgement_comparisonId_key" ON "AIJudgement"("comparisonId");

-- CreateIndex
CREATE UNIQUE INDEX "ManualSelection_comparisonId_key" ON "ManualSelection"("comparisonId");

-- AddForeignKey
ALTER TABLE "AIJudgement" ADD CONSTRAINT "AIJudgement_comparisonId_fkey" FOREIGN KEY ("comparisonId") REFERENCES "Comparison"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManualSelection" ADD CONSTRAINT "ManualSelection_comparisonId_fkey" FOREIGN KEY ("comparisonId") REFERENCES "Comparison"("id") ON DELETE CASCADE ON UPDATE CASCADE;
