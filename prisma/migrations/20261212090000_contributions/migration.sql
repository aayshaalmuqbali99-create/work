-- CreateEnum
CREATE TYPE "ContributionKind" AS ENUM ('PHOTO', 'DEVICE', 'DOCUMENT', 'INFO');

-- CreateEnum
CREATE TYPE "ContributionStatus" AS ENUM ('NEW', 'IN_REVIEW', 'CONTACTED', 'ACCEPTED', 'PUBLISHED', 'DECLINED');

-- CreateTable
CREATE TABLE "Contribution" (
    "id" TEXT NOT NULL,
    "kind" "ContributionKind" NOT NULL,
    "status" "ContributionStatus" NOT NULL DEFAULT 'NEW',
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "era" TEXT NOT NULL DEFAULT '',
    "place" TEXT NOT NULL DEFAULT '',
    "whereNow" TEXT NOT NULL DEFAULT '',
    "name" TEXT NOT NULL,
    "employeeNo" TEXT NOT NULL,
    "department" TEXT NOT NULL DEFAULT '',
    "email" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL,
    "creditName" BOOLEAN NOT NULL DEFAULT false,
    "photos" JSONB NOT NULL DEFAULT '[]',
    "adminNote" TEXT NOT NULL DEFAULT '',
    "museumItemId" TEXT,
    "ip" TEXT,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contribution_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Contribution_status_createdAt_idx" ON "Contribution"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Contribution_deletedAt_idx" ON "Contribution"("deletedAt");

