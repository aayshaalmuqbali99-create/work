-- CreateEnum
CREATE TYPE "MuseumKind" AS ENUM ('OBJECT', 'PHOTO', 'DOCUMENT');

-- CreateTable
CREATE TABLE "MuseumItem" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "number" TEXT NOT NULL DEFAULT '',
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "kind" "MuseumKind" NOT NULL DEFAULT 'OBJECT',
    "hallAr" TEXT NOT NULL DEFAULT '',
    "hallEn" TEXT NOT NULL DEFAULT '',
    "titleAr" TEXT NOT NULL DEFAULT '',
    "titleEn" TEXT NOT NULL DEFAULT '',
    "subtitleAr" TEXT NOT NULL DEFAULT '',
    "subtitleEn" TEXT NOT NULL DEFAULT '',
    "summaryAr" TEXT NOT NULL DEFAULT '',
    "summaryEn" TEXT NOT NULL DEFAULT '',
    "bodyAr" TEXT NOT NULL DEFAULT '',
    "bodyEn" TEXT NOT NULL DEFAULT '',
    "factsAr" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "factsEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "stepsAr" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "stepsEn" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "stepsTitleAr" TEXT NOT NULL DEFAULT '',
    "stepsTitleEn" TEXT NOT NULL DEFAULT '',
    "sections" JSONB NOT NULL DEFAULT '[]',
    "references" JSONB NOT NULL DEFAULT '[]',
    "videoUrl" TEXT,
    "videoCaptionAr" TEXT NOT NULL DEFAULT '',
    "videoCaptionEn" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "deletedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MuseumItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MuseumImage" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "captionAr" TEXT NOT NULL DEFAULT '',
    "captionEn" TEXT NOT NULL DEFAULT '',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MuseumImage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MuseumItem_slug_key" ON "MuseumItem"("slug");

-- CreateIndex
CREATE INDEX "MuseumItem_status_sortOrder_idx" ON "MuseumItem"("status", "sortOrder");

-- CreateIndex
CREATE INDEX "MuseumItem_deletedAt_idx" ON "MuseumItem"("deletedAt");

-- CreateIndex
CREATE INDEX "MuseumImage_itemId_sortOrder_idx" ON "MuseumImage"("itemId", "sortOrder");

-- AddForeignKey
ALTER TABLE "MuseumImage" ADD CONSTRAINT "MuseumImage_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "MuseumItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
