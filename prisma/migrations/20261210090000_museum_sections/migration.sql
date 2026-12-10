-- Split the Omantel Museum into three sections: photos, telephones, equipment (one-time data update of the starter pieces).
UPDATE "MuseumItem" SET "hallAr" = 'الصور', "hallEn" = 'Photos', "sortOrder" = 10 WHERE "slug" = 'ministry-of-posts-telegraphs-telephones-building';
UPDATE "MuseumItem" SET "hallAr" = 'الصور', "hallEn" = 'Photos', "sortOrder" = 20 WHERE "slug" = 'drafting-office';
UPDATE "MuseumItem" SET "hallAr" = 'الصور', "hallEn" = 'Photos', "sortOrder" = 30 WHERE "slug" = 'technician-wiring';
UPDATE "MuseumItem" SET "hallAr" = 'الهواتف', "hallEn" = 'Telephones', "sortOrder" = 110 WHERE "slug" = 'green-push-button-telephone';
UPDATE "MuseumItem" SET "hallAr" = 'الهواتف', "hallEn" = 'Telephones', "sortOrder" = 120 WHERE "slug" = 'ericsson-line-test-telephone';
UPDATE "MuseumItem" SET "hallAr" = 'الهواتف', "hallEn" = 'Telephones', "sortOrder" = 130 WHERE "slug" = 'card-payphone';
UPDATE "MuseumItem" SET "hallAr" = 'الهواتف', "hallEn" = 'Telephones', "sortOrder" = 140 WHERE "slug" = 'smartcard-payphone';
UPDATE "MuseumItem" SET "hallAr" = 'أجهزة ومعدّات', "hallEn" = 'Equipment', "sortOrder" = 210 WHERE "slug" = 'manual-telephone-switchboard';
UPDATE "MuseumItem" SET "hallAr" = 'أجهزة ومعدّات', "hallEn" = 'Equipment', "sortOrder" = 220 WHERE "slug" = 'hp-3556a-psophometer';
