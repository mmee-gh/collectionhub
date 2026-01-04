-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_CardCopy" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cardId" INTEGER NOT NULL,
    "parallelKey" TEXT,
    "parallelColor" TEXT,
    "isNumbered" BOOLEAN NOT NULL DEFAULT false,
    "serialThis" INTEGER,
    "serialTotal" INTEGER,
    "isRookie" BOOLEAN NOT NULL DEFAULT false,
    "hasAutograph" BOOLEAN NOT NULL DEFAULT false,
    "autographType" TEXT,
    "autographSigner" TEXT,
    "hasMemorabilia" BOOLEAN NOT NULL DEFAULT false,
    "memorabiliaType" TEXT,
    "memorabiliaUse" TEXT,
    "graded" BOOLEAN NOT NULL DEFAULT false,
    "gradingCompany" TEXT,
    "grade" TEXT,
    "autoGrade" TEXT,
    "certNumber" TEXT,
    "isPop1" BOOLEAN NOT NULL DEFAULT false,
    "conditionNotes" TEXT,
    "storageLocation" TEXT,
    "purchaseDate" DATETIME,
    "purchaseSource" TEXT,
    "purchasePrice" REAL,
    "tax" REAL,
    "shipping" REAL,
    "allInCost" REAL,
    "estimatedValue" REAL,
    "lastValueCheck" DATETIME,
    "compNotes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'owned',
    "saleDate" DATETIME,
    "salePrice" REAL,
    "fees" REAL,
    "netProceeds" REAL,
    "tradeDetails" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "CardCopy_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "Card" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_CardCopy" ("allInCost", "autoGrade", "autographSigner", "autographType", "cardId", "certNumber", "compNotes", "conditionNotes", "createdAt", "estimatedValue", "fees", "grade", "graded", "gradingCompany", "hasAutograph", "hasMemorabilia", "id", "isNumbered", "isRookie", "lastValueCheck", "memorabiliaType", "memorabiliaUse", "netProceeds", "notes", "parallelColor", "parallelKey", "purchaseDate", "purchasePrice", "purchaseSource", "saleDate", "salePrice", "serialThis", "serialTotal", "shipping", "status", "storageLocation", "tax", "tradeDetails", "updatedAt") SELECT "allInCost", "autoGrade", "autographSigner", "autographType", "cardId", "certNumber", "compNotes", "conditionNotes", "createdAt", "estimatedValue", "fees", "grade", "graded", "gradingCompany", "hasAutograph", "hasMemorabilia", "id", "isNumbered", "isRookie", "lastValueCheck", "memorabiliaType", "memorabiliaUse", "netProceeds", "notes", "parallelColor", "parallelKey", "purchaseDate", "purchasePrice", "purchaseSource", "saleDate", "salePrice", "serialThis", "serialTotal", "shipping", "status", "storageLocation", "tax", "tradeDetails", "updatedAt" FROM "CardCopy";
DROP TABLE "CardCopy";
ALTER TABLE "new_CardCopy" RENAME TO "CardCopy";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
