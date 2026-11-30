-- AlterTable
ALTER TABLE "Device" ADD COLUMN     "specsAr" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "specsEn" TEXT[] DEFAULT ARRAY[]::TEXT[];
