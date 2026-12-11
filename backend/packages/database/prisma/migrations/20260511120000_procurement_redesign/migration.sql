-- Procurement redesign: new enums, status expansions, PO / Expense / LC

-- SystemRoleCode
ALTER TYPE "SystemRoleCode" ADD VALUE IF NOT EXISTS 'PROCUREMENT_OFFICER';

-- ShipmentStatus expansions
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'SHIPMENT_PENDING';
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'READY_FOR_SHIPMENT';
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'SHIPPED';
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'ARRIVED_AT_PORT';
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'UNDER_CUSTOMS_CLEARANCE';
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'CUSTOMS_CLEARED';
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'RECEIVED_AT_WAREHOUSE';
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'DELAYED';
ALTER TYPE "ShipmentStatus" ADD VALUE IF NOT EXISTS 'RETURNED';

-- TenderStatus expansions
ALTER TYPE "TenderStatus" ADD VALUE IF NOT EXISTS 'NEW';
ALTER TYPE "TenderStatus" ADD VALUE IF NOT EXISTS 'APPLIED';
ALTER TYPE "TenderStatus" ADD VALUE IF NOT EXISTS 'TECHNICAL_EVALUATION';
ALTER TYPE "TenderStatus" ADD VALUE IF NOT EXISTS 'FINANCIAL_EVALUATION';
ALTER TYPE "TenderStatus" ADD VALUE IF NOT EXISTS 'ACCEPTED';
ALTER TYPE "TenderStatus" ADD VALUE IF NOT EXISTS 'REJECTED';
ALTER TYPE "TenderStatus" ADD VALUE IF NOT EXISTS 'NON_AWARDED';
ALTER TYPE "TenderStatus" ADD VALUE IF NOT EXISTS 'PENDING_DECISION';

-- SecurityInstrumentStatus expansions
ALTER TYPE "SecurityInstrumentStatus" ADD VALUE IF NOT EXISTS 'PENDING';
ALTER TYPE "SecurityInstrumentStatus" ADD VALUE IF NOT EXISTS 'SUBMITTED';
ALTER TYPE "SecurityInstrumentStatus" ADD VALUE IF NOT EXISTS 'UNDER_VERIFICATION';
ALTER TYPE "SecurityInstrumentStatus" ADD VALUE IF NOT EXISTS 'VERIFIED';
ALTER TYPE "SecurityInstrumentStatus" ADD VALUE IF NOT EXISTS 'ACCEPTED';
ALTER TYPE "SecurityInstrumentStatus" ADD VALUE IF NOT EXISTS 'REJECTED';
ALTER TYPE "SecurityInstrumentStatus" ADD VALUE IF NOT EXISTS 'REFUNDED';
ALTER TYPE "SecurityInstrumentStatus" ADD VALUE IF NOT EXISTS 'ENCASHED';

-- DeliveryStatus expansions
ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'PENDING';
ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'READY_FOR_DISPATCH';
ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'IN_TRANSIT';
ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'PARTIALLY_DELIVERED';
ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'DELAYED';
ALTER TYPE "DeliveryStatus" ADD VALUE IF NOT EXISTS 'COMPLETED';

-- New enums
DO $$ BEGIN
  CREATE TYPE "PartnerStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'ACTIVE', 'INACTIVE', 'SUSPENDED', 'BLACKLISTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "ProductRegistrationStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'ACTIVE', 'INACTIVE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "PurchaseOrderStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'ISSUED', 'SENT_TO_SUPPLIER', 'ACKNOWLEDGED', 'UNDER_PROCESS', 'PARTIALLY_FULFILLED', 'FULLY_FULFILLED', 'COMPLETED', 'ON_HOLD', 'REJECTED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "ExpenseCategory" AS ENUM ('TENDER_FEES', 'CDR_CHARGES', 'BANK_CHARGES', 'DOCUMENTATION', 'TRANSPORTATION', 'SHIPPING', 'CUSTOMS', 'LOADING', 'WAREHOUSE', 'STORAGE', 'INSPECTION', 'ADMINISTRATIVE', 'OTHER');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "ExpenseStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PAID', 'UNPAID', 'PARTIALLY_PAID', 'REJECTED', 'CANCELLED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "LetterOfCreditStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'ISSUED', 'ACTIVE', 'DOCUMENTS_SUBMITTED', 'UNDER_BANK_REVIEW', 'ACCEPTED', 'PAYMENT_PENDING', 'PAYMENT_COMPLETED', 'EXPIRED', 'CANCELLED', 'CLOSED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Supplier status + fields
ALTER TABLE "Supplier" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Supplier" ALTER COLUMN "status" TYPE "PartnerStatus" USING (
  CASE "status"::text
    WHEN 'ACTIVE' THEN 'ACTIVE'::"PartnerStatus"
    WHEN 'INACTIVE' THEN 'INACTIVE'::"PartnerStatus"
    WHEN 'DRAFT' THEN 'DRAFT'::"PartnerStatus"
    ELSE 'INACTIVE'::"PartnerStatus"
  END
);
ALTER TABLE "Supplier" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'::"PartnerStatus";
ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "companyName" TEXT;
ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "city" TEXT;
ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "businessAddress" TEXT;
ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "ntn" TEXT;
ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "strn" TEXT;
ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "bankDetails" TEXT;
ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "paymentInfo" TEXT;
ALTER TABLE "Supplier" ADD COLUMN IF NOT EXISTS "category" TEXT;

-- Product status + pricing fields
ALTER TABLE "Product" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Product" ALTER COLUMN "status" TYPE "ProductRegistrationStatus" USING (
  CASE "status"::text
    WHEN 'ACTIVE' THEN 'ACTIVE'::"ProductRegistrationStatus"
    WHEN 'INACTIVE' THEN 'INACTIVE'::"ProductRegistrationStatus"
    WHEN 'DRAFT' THEN 'DRAFT'::"ProductRegistrationStatus"
    ELSE 'INACTIVE'::"ProductRegistrationStatus"
  END
);
ALTER TABLE "Product" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'::"ProductRegistrationStatus";
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "modelNumber" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "purchasePrice" DECIMAL(18,6);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "sellingPrice" DECIMAL(18,6);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "quotedPrice" DECIMAL(18,6);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "taxPercentage" DECIMAL(5,2);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "discount" DECIMAL(18,6);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "currency" TEXT NOT NULL DEFAULT 'PKR';
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "warrantyInfo" TEXT;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "expiryInfo" TEXT;

-- ImportShipment transit fields
ALTER TABLE "ImportShipment" ADD COLUMN IF NOT EXISTS "purchaseOrderId" UUID;
ALTER TABLE "ImportShipment" ADD COLUMN IF NOT EXISTS "shippingCompany" TEXT;
ALTER TABLE "ImportShipment" ADD COLUMN IF NOT EXISTS "trackingNumber" TEXT;
ALTER TABLE "ImportShipment" ADD COLUMN IF NOT EXISTS "currentLocation" TEXT;
ALTER TABLE "ImportShipment" ADD COLUMN IF NOT EXISTS "destinationWarehouse" TEXT;

-- SecurityInstrument CDR enrichments
ALTER TABLE "SecurityInstrument" ADD COLUMN IF NOT EXISTS "branchName" TEXT;
ALTER TABLE "SecurityInstrument" ADD COLUMN IF NOT EXISTS "issuingCompany" TEXT;
ALTER TABLE "SecurityInstrument" ADD COLUMN IF NOT EXISTS "releaseRequestedAt" TIMESTAMP(3);
ALTER TABLE "SecurityInstrument" ADD COLUMN IF NOT EXISTS "refundStatus" TEXT;
ALTER TABLE "SecurityInstrument" ADD COLUMN IF NOT EXISTS "refundAmount" DECIMAL(18,6);
ALTER TABLE "SecurityInstrument" ADD COLUMN IF NOT EXISTS "refundDate" DATE;
ALTER TABLE "SecurityInstrument" ADD COLUMN IF NOT EXISTS "refundRemarks" TEXT;
ALTER TABLE "SecurityInstrument" ADD COLUMN IF NOT EXISTS "bankConfirmation" TEXT;

-- Delivery PO linkage
ALTER TABLE "Delivery" ADD COLUMN IF NOT EXISTS "purchaseOrderId" UUID;
ALTER TABLE "Delivery" ADD COLUMN IF NOT EXISTS "shipmentNumber" TEXT;
ALTER TABLE "Delivery" ADD COLUMN IF NOT EXISTS "transportCompany" TEXT;
ALTER TABLE "Delivery" ADD COLUMN IF NOT EXISTS "deliveryLocation" TEXT;
ALTER TABLE "Delivery" ADD COLUMN IF NOT EXISTS "expectedArrival" TIMESTAMP(3);

-- PurchaseOrder
CREATE TABLE IF NOT EXISTS "PurchaseOrder" (
  "id" UUID NOT NULL,
  "number" TEXT NOT NULL,
  "orderDate" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "tenderId" UUID,
  "supplierId" UUID NOT NULL,
  "status" "PurchaseOrderStatus" NOT NULL DEFAULT 'DRAFT',
  "paymentTerms" TEXT,
  "deliveryTerms" TEXT,
  "deliveryLocation" TEXT,
  "expectedDeliveryDate" DATE,
  "currency" TEXT NOT NULL DEFAULT 'PKR',
  "taxAmount" DECIMAL(18,6) NOT NULL DEFAULT 0,
  "totalAmount" DECIMAL(18,6) NOT NULL DEFAULT 0,
  "notes" TEXT,
  "issuedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdBy" UUID,
  "updatedBy" UUID,
  "version" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "PurchaseOrder_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PurchaseOrder_number_key" ON "PurchaseOrder"("number");
CREATE INDEX IF NOT EXISTS "PurchaseOrder_status_idx" ON "PurchaseOrder"("status");
CREATE INDEX IF NOT EXISTS "PurchaseOrder_tenderId_idx" ON "PurchaseOrder"("tenderId");
CREATE INDEX IF NOT EXISTS "PurchaseOrder_supplierId_idx" ON "PurchaseOrder"("supplierId");
CREATE INDEX IF NOT EXISTS "PurchaseOrder_orderDate_idx" ON "PurchaseOrder"("orderDate");

CREATE TABLE IF NOT EXISTS "PurchaseOrderLine" (
  "id" UUID NOT NULL,
  "purchaseOrderId" UUID NOT NULL,
  "lineNo" INTEGER NOT NULL,
  "productId" UUID,
  "productCode" TEXT,
  "productName" TEXT NOT NULL,
  "quantity" DECIMAL(18,6) NOT NULL,
  "unitPrice" DECIMAL(18,6) NOT NULL,
  "unit" TEXT NOT NULL,
  "taxAmount" DECIMAL(18,6) NOT NULL DEFAULT 0,
  "lineTotal" DECIMAL(18,6) NOT NULL,
  CONSTRAINT "PurchaseOrderLine_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PurchaseOrderLine_purchaseOrderId_lineNo_key" ON "PurchaseOrderLine"("purchaseOrderId", "lineNo");

CREATE TABLE IF NOT EXISTS "PurchaseOrderEvent" (
  "id" UUID NOT NULL,
  "purchaseOrderId" UUID NOT NULL,
  "step" TEXT NOT NULL,
  "sequence" INTEGER NOT NULL,
  "completedAt" TIMESTAMP(3),
  "notes" TEXT,
  "actorId" UUID,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PurchaseOrderEvent_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "PurchaseOrderEvent_purchaseOrderId_sequence_key" ON "PurchaseOrderEvent"("purchaseOrderId", "sequence");

CREATE TABLE IF NOT EXISTS "Expense" (
  "id" UUID NOT NULL,
  "reference" TEXT NOT NULL,
  "category" "ExpenseCategory" NOT NULL,
  "description" TEXT NOT NULL,
  "tenderId" UUID,
  "purchaseOrderId" UUID,
  "supplierId" UUID,
  "expenseDate" DATE NOT NULL,
  "amount" DECIMAL(18,6) NOT NULL,
  "taxAmount" DECIMAL(18,6) NOT NULL DEFAULT 0,
  "currency" TEXT NOT NULL DEFAULT 'PKR',
  "paymentMethod" TEXT,
  "paymentReference" TEXT,
  "status" "ExpenseStatus" NOT NULL DEFAULT 'DRAFT',
  "remarks" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdBy" UUID,
  "version" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "Expense_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Expense_reference_key" ON "Expense"("reference");
CREATE INDEX IF NOT EXISTS "Expense_status_idx" ON "Expense"("status");
CREATE INDEX IF NOT EXISTS "Expense_category_idx" ON "Expense"("category");
CREATE INDEX IF NOT EXISTS "Expense_tenderId_idx" ON "Expense"("tenderId");
CREATE INDEX IF NOT EXISTS "Expense_purchaseOrderId_idx" ON "Expense"("purchaseOrderId");
CREATE INDEX IF NOT EXISTS "Expense_expenseDate_idx" ON "Expense"("expenseDate");

CREATE TABLE IF NOT EXISTS "LetterOfCredit" (
  "id" UUID NOT NULL,
  "reference" TEXT NOT NULL,
  "bankName" TEXT NOT NULL,
  "issueDate" DATE,
  "expiryDate" DATE,
  "amount" DECIMAL(18,6) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "beneficiary" TEXT,
  "purchaseOrderId" UUID,
  "shipmentId" UUID,
  "supplierId" UUID,
  "requiredDocuments" TEXT,
  "paymentStatus" TEXT,
  "status" "LetterOfCreditStatus" NOT NULL DEFAULT 'DRAFT',
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "createdBy" UUID,
  "version" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "LetterOfCredit_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "LetterOfCredit_reference_key" ON "LetterOfCredit"("reference");
CREATE INDEX IF NOT EXISTS "LetterOfCredit_status_idx" ON "LetterOfCredit"("status");
CREATE INDEX IF NOT EXISTS "LetterOfCredit_purchaseOrderId_idx" ON "LetterOfCredit"("purchaseOrderId");
CREATE INDEX IF NOT EXISTS "LetterOfCredit_shipmentId_idx" ON "LetterOfCredit"("shipmentId");
CREATE INDEX IF NOT EXISTS "LetterOfCredit_expiryDate_idx" ON "LetterOfCredit"("expiryDate");

-- Foreign keys (ignore if already present)
DO $$ BEGIN
  ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "Tender"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "PurchaseOrder" ADD CONSTRAINT "PurchaseOrder_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "PurchaseOrderLine" ADD CONSTRAINT "PurchaseOrderLine_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "PurchaseOrderLine" ADD CONSTRAINT "PurchaseOrderLine_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "PurchaseOrderEvent" ADD CONSTRAINT "PurchaseOrderEvent_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "Expense" ADD CONSTRAINT "Expense_tenderId_fkey" FOREIGN KEY ("tenderId") REFERENCES "Tender"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "Expense" ADD CONSTRAINT "Expense_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "Expense" ADD CONSTRAINT "Expense_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "LetterOfCredit" ADD CONSTRAINT "LetterOfCredit_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "LetterOfCredit" ADD CONSTRAINT "LetterOfCredit_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES "ImportShipment"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "LetterOfCredit" ADD CONSTRAINT "LetterOfCredit_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "ImportShipment" ADD CONSTRAINT "ImportShipment_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "Delivery" ADD CONSTRAINT "Delivery_purchaseOrderId_fkey" FOREIGN KEY ("purchaseOrderId") REFERENCES "PurchaseOrder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
