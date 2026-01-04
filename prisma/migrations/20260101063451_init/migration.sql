-- CreateTable
CREATE TABLE "Card" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "sport" TEXT NOT NULL,
    "league" TEXT,
    "team" TEXT,
    "position" TEXT,
    "year" INTEGER NOT NULL,
    "manufacturer" TEXT NOT NULL,
    "set" TEXT NOT NULL,
    "subset" TEXT,
    "cardNumber" TEXT NOT NULL,
    "playerFirstName" TEXT NOT NULL,
    "playerLastName" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "CardCopy" (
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

-- CreateTable
CREATE TABLE "Image" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "cardCopyId" INTEGER NOT NULL,
    "filePath" TEXT NOT NULL,
    "label" TEXT,
    "sortOrder" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Image_cardCopyId_fkey" FOREIGN KEY ("cardCopyId") REFERENCES "CardCopy" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Book" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "volume" TEXT,
    "authorFirstName" TEXT,
    "authorLastName" TEXT,
    "publisher" TEXT,
    "publicationCity" TEXT,
    "language" TEXT,
    "firstPrintYear" INTEGER,
    "firstPrintMonth" INTEGER,
    "isbn" TEXT,
    "edition" TEXT,
    "format" TEXT,
    "binding" TEXT,
    "pages" INTEGER,
    "dimensions" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "BookCopy" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bookId" INTEGER NOT NULL,
    "printingYear" INTEGER,
    "printingMonth" INTEGER,
    "condition" TEXT,
    "dustJacketCondition" TEXT,
    "hasDustJacket" BOOLEAN NOT NULL DEFAULT false,
    "exLibrary" BOOLEAN NOT NULL DEFAULT false,
    "signed" BOOLEAN NOT NULL DEFAULT false,
    "inscribed" BOOLEAN NOT NULL DEFAULT false,
    "inscriptionText" TEXT,
    "provenance" TEXT,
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
    CONSTRAINT "BookCopy_bookId_fkey" FOREIGN KEY ("bookId") REFERENCES "Book" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BookImage" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bookCopyId" INTEGER NOT NULL,
    "filePath" TEXT NOT NULL,
    "label" TEXT,
    "sortOrder" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BookImage_bookCopyId_fkey" FOREIGN KEY ("bookCopyId") REFERENCES "BookCopy" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
