import { hash as argon2Hash } from '@node-rs/argon2';
import {
  PrismaClient,
  SystemRoleCode,
  EntityLifecycleStatus,
  PartnerStatus,
  ProductRegistrationStatus,
  ShipmentStatus,
  TenderStatus,
  PurchaseOrderStatus,
  ExpenseCategory,
  ExpenseStatus,
  LetterOfCreditStatus,
  SecurityInstrumentType,
  SecurityInstrumentStatus,
  DeliveryStatus,
} from '../generated/client';

const prisma = new PrismaClient();

const MODULES = [
  'dashboard',
  'notifications',
  'manufacturers',
  'suppliers',
  'products',
  'tenders',
  'cdr',
  'purchase_orders',
  'expenses',
  'deliveries',
  'stock_transit',
  'letters_of_credit',
  'stock_in_hand',
  'reports',
  'documents',
  'employees',
  'roles',
  'company_settings',
  'audit',
  // retained for legacy API modules still mounted
  'imports',
  'securities',
  'inventory',
  'warehouses',
  'receipts',
  'approvals',
] as const;

const ACTIONS = [
  'view',
  'create',
  'edit_draft',
  'submit',
  'approve',
  'finalize',
  'cancel',
  'reverse',
  'export',
  'administer',
] as const;

const ROLE_PERMS: Record<SystemRoleCode, 'all' | string[]> = {
  OWNER: 'all',
  TENDER_MANAGER: [
    'dashboard:view',
    'tenders:view',
    'tenders:create',
    'tenders:edit_draft',
    'tenders:submit',
    'tenders:finalize',
    'cdr:view',
    'cdr:create',
    'cdr:approve',
    'purchase_orders:view',
    'purchase_orders:approve',
    'products:view',
    'suppliers:view',
    'manufacturers:view',
    'documents:view',
    'documents:create',
    'notifications:view',
    'reports:view',
  ],
  IMPORT_MANAGER: [
    'dashboard:view',
    'stock_transit:view',
    'stock_transit:create',
    'letters_of_credit:view',
    'purchase_orders:view',
    'suppliers:view',
    'products:view',
    'documents:view',
    'notifications:view',
  ],
  PROCUREMENT_OFFICER: [
    'dashboard:view',
    'tenders:view',
    'cdr:view',
    'purchase_orders:view',
    'purchase_orders:create',
    'purchase_orders:edit_draft',
    'purchase_orders:submit',
    'purchase_orders:approve',
    'purchase_orders:finalize',
    'expenses:view',
    'expenses:create',
    'deliveries:view',
    'stock_transit:view',
    'stock_transit:create',
    'letters_of_credit:view',
    'letters_of_credit:create',
    'letters_of_credit:approve',
    'suppliers:view',
    'products:view',
    'manufacturers:view',
    'documents:view',
    'reports:view',
    'notifications:view',
  ],
  INVENTORY_MANAGER: [
    'dashboard:view',
    'stock_in_hand:view',
    'stock_in_hand:create',
    'stock_in_hand:approve',
    'stock_in_hand:finalize',
    'stock_in_hand:reverse',
    'stock_transit:view',
    'deliveries:view',
    'deliveries:edit_draft',
    'deliveries:finalize',
    'purchase_orders:view',
    'products:view',
    'documents:view',
    'reports:view',
    'notifications:view',
  ],
  DOCUMENTATION_OFFICER: [
    'dashboard:view',
    'documents:view',
    'documents:create',
    'tenders:view',
    'deliveries:view',
    'notifications:view',
  ],
  ACCOUNTS_OFFICER: [
    'dashboard:view',
    'expenses:view',
    'expenses:create',
    'expenses:approve',
    'expenses:finalize',
    'cdr:view',
    'cdr:approve',
    'letters_of_credit:view',
    'letters_of_credit:approve',
    'purchase_orders:view',
    'documents:view',
    'reports:view',
    'reports:export',
    'notifications:view',
  ],
  AUDITOR: MODULES.flatMap((m) => [`${m}:view`, `${m}:export`]),
};

const DEMO_USERS: Array<{
  email: string;
  firstName: string;
  lastName: string;
  role: SystemRoleCode;
}> = [
  { email: 'owner@saru.demo', firstName: 'Ayesha', lastName: 'Khan', role: SystemRoleCode.OWNER },
  { email: 'tender@saru.demo', firstName: 'Bilal', lastName: 'Ahmed', role: SystemRoleCode.TENDER_MANAGER },
  {
    email: 'procurement@saru.demo',
    firstName: 'Sana',
    lastName: 'Malik',
    role: SystemRoleCode.PROCUREMENT_OFFICER,
  },
  { email: 'inventory@saru.demo', firstName: 'Omar', lastName: 'Raza', role: SystemRoleCode.INVENTORY_MANAGER },
  { email: 'accounts@saru.demo', firstName: 'Faraz', lastName: 'Ali', role: SystemRoleCode.ACCOUNTS_OFFICER },
  { email: 'auditor@saru.demo', firstName: 'Nadia', lastName: 'Qureshi', role: SystemRoleCode.AUDITOR },
];

async function main() {
  console.log('Seeding Saru International procurement demo data...');

  await prisma.organization.upsert({
    where: { id: '00000000-0000-4000-8000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000001',
      name: 'Saru International Pvt. Ltd.',
      shortName: 'Saru',
    },
  });

  const permissionIds = new Map<string, string>();
  for (const module of MODULES) {
    for (const action of ACTIONS) {
      const code = `${module}:${action}`;
      const perm = await prisma.permission.upsert({
        where: { code },
        update: {},
        create: { module, action, code, description: `${action} on ${module}` },
      });
      permissionIds.set(code, perm.id);
    }
  }

  const roleIds = new Map<SystemRoleCode, string>();
  for (const code of Object.values(SystemRoleCode)) {
    const role = await prisma.role.upsert({
      where: { code },
      update: {},
      create: {
        code,
        name: code.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
        isSystem: true,
      },
    });
    roleIds.set(code, role.id);

    const wanted = ROLE_PERMS[code] ?? ['dashboard:view'];
    const codes = wanted === 'all' ? [...permissionIds.keys()] : wanted;
    for (const permCode of codes) {
      const permissionId = permissionIds.get(permCode);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId } },
        update: {},
        create: { roleId: role.id, permissionId },
      });
    }
  }

  const passwordHash = await argon2Hash('Demo@1234');

  const dept = await prisma.department.upsert({
    where: { code: 'MOH-PK' },
    update: {},
    create: {
      code: 'MOH-PK',
      name: 'Ministry of Health Demo',
      type: 'ministry',
      city: 'Islamabad',
      province: 'ICT',
      status: EntityLifecycleStatus.ACTIVE,
    },
  });

  for (const u of DEMO_USERS) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        firstName: u.firstName,
        lastName: u.lastName,
        displayName: `${u.firstName} ${u.lastName}`,
        status: 'ACTIVE',
        departmentId: dept.id,
      },
      create: {
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        displayName: `${u.firstName} ${u.lastName}`,
        status: 'ACTIVE',
        departmentId: dept.id,
      },
    });
    await prisma.userCredential.upsert({
      where: { userId: user.id },
      update: { passwordHash },
      create: { userId: user.id, passwordHash },
    });
    const roleId = roleIds.get(u.role)!;
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId } },
      update: {},
      create: { userId: user.id, roleId },
    });
    await prisma.employeeProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        employeeCode: u.email.split('@')[0]!.toUpperCase(),
        jobTitle: u.role.replace(/_/g, ' '),
      },
    });
  }

  const category = await prisma.category.upsert({
    where: { code: 'MED-SUP' },
    update: {},
    create: { code: 'MED-SUP', name: 'Medical Supplies', status: EntityLifecycleStatus.ACTIVE },
  });

  const manufacturer = await prisma.manufacturer.upsert({
    where: { code: 'MFG-DEMO' },
    update: {},
    create: {
      code: 'MFG-DEMO',
      name: 'Demo MedTech GmbH',
      country: 'Germany',
      status: EntityLifecycleStatus.ACTIVE,
    },
  });

  const supplier = await prisma.supplier.upsert({
    where: { code: 'SUP-DEMO' },
    update: { status: PartnerStatus.ACTIVE },
    create: {
      code: 'SUP-DEMO',
      name: 'Global Pharma Trading',
      companyName: 'Global Pharma Trading FZE',
      country: 'UAE',
      city: 'Dubai',
      contactName: 'Procurement Desk',
      email: 'orders@demo-supplier.example',
      status: PartnerStatus.ACTIVE,
      category: 'Medical supplies',
    },
  });

  const whLhr = await prisma.warehouse.upsert({
    where: { code: 'WH-LHR' },
    update: {},
    create: {
      code: 'WH-LHR',
      name: 'Lahore Central Warehouse',
      city: 'Lahore',
      status: EntityLifecycleStatus.ACTIVE,
    },
  });

  await prisma.warehouse.upsert({
    where: { code: 'WH-KHI' },
    update: {},
    create: {
      code: 'WH-KHI',
      name: 'Karachi Bonded Warehouse',
      city: 'Karachi',
      status: EntityLifecycleStatus.ACTIVE,
    },
  });

  const products = [
    { sku: 'SKU-GLOVE-M', name: 'Surgical Gloves Medium', packagingUnit: 'BOX', purchasePrice: 12.5 },
    { sku: 'SKU-SYR-5ML', name: 'Disposable Syringe 5ml', packagingUnit: 'BOX', purchasePrice: 4.2 },
    { sku: 'SKU-MASK-N95', name: 'N95 Respirator Mask', packagingUnit: 'BOX', purchasePrice: 18.0 },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {
        status: ProductRegistrationStatus.ACTIVE,
        purchasePrice: p.purchasePrice,
      },
      create: {
        sku: p.sku,
        name: p.name,
        categoryId: category.id,
        manufacturerId: manufacturer.id,
        packagingUnit: p.packagingUnit,
        brand: 'SaruCare',
        countryOfOrigin: 'Germany',
        purchasePrice: p.purchasePrice,
        sellingPrice: p.purchasePrice * 1.35,
        currency: 'USD',
        status: ProductRegistrationStatus.ACTIVE,
        variants: {
          create: {
            sku: `${p.sku}-01`,
            name: 'Default',
            purchaseUnit: p.packagingUnit,
            sellingUnit: p.packagingUnit,
            conversionFactor: 1,
            barcode: `${p.sku}-BC`,
          },
        },
      },
    });
  }

  const variant = await prisma.productVariant.findFirst({ where: { sku: 'SKU-GLOVE-M-01' } });
  const product = await prisma.product.findUnique({ where: { sku: 'SKU-GLOVE-M' } });

  if (variant && product) {
    let tender = await prisma.tender.findUnique({ where: { reference: 'TND-2026-000001' } });
    if (!tender) {
      tender = await prisma.tender.create({
        data: {
          reference: 'TND-2026-000001',
          title: 'Demo Surgical Consumables Tender',
          departmentId: dept.id,
          procuringAgency: 'Ministry of Health Demo',
          submissionDeadline: new Date('2026-12-01T12:00:00Z'),
          status: TenderStatus.AWARDED,
          estimatedValue: 2500000,
          currency: 'PKR',
          lines: {
            create: [
              {
                lineNo: 1,
                productId: product.id,
                variantId: variant.id,
                description: product.name,
                quantity: 200,
                unit: 'BOX',
                estimatedUnitPrice: 4500,
              },
            ],
          },
          checklist: {
            create: [
              { code: 'TECH_SPEC', title: 'Technical specifications attached', required: true, completed: true },
              { code: 'CDR', title: 'CDR / bid security prepared', required: true, completed: true },
              { code: 'AUTH_LETTER', title: 'Authorization letter', required: true, completed: true },
            ],
          },
        },
      });
    }

    await prisma.securityInstrument.upsert({
      where: { reference: 'CDR-HBL-88421' },
      update: {},
      create: {
        reference: 'CDR-HBL-88421',
        type: SecurityInstrumentType.CDR,
        status: SecurityInstrumentStatus.SUBMITTED,
        tenderId: tender.id,
        issuingBank: 'Habib Bank',
        branchName: 'Clifton',
        amount: 500000,
        currency: 'PKR',
        beneficiary: 'Procurement Authority',
        issuingCompany: 'Saru International Pvt. Ltd.',
        issueDate: new Date('2026-02-10'),
        expiryDate: new Date('2026-06-30'),
      },
    });

    let purchaseOrder = await prisma.purchaseOrder.findUnique({ where: { number: 'PO-2026-0001' } });
    if (!purchaseOrder) {
      purchaseOrder = await prisma.purchaseOrder.create({
        data: {
          number: 'PO-2026-0001',
          orderDate: new Date('2026-03-01'),
          tenderId: tender.id,
          supplierId: supplier.id,
          status: PurchaseOrderStatus.ISSUED,
          paymentTerms: 'LC sight',
          deliveryTerms: 'CIF Karachi',
          deliveryLocation: 'Karachi Bonded Warehouse',
          expectedDeliveryDate: new Date('2026-04-18'),
          currency: 'PKR',
          taxAmount: 0,
          totalAmount: 4250000,
          issuedAt: new Date('2026-03-02'),
          lines: {
            create: [
              {
                lineNo: 1,
                productId: product.id,
                productCode: product.sku,
                productName: product.name,
                quantity: 500,
                unitPrice: 8500,
                unit: 'BOX',
                taxAmount: 0,
                lineTotal: 4250000,
              },
            ],
          },
          events: {
            create: [
              { step: 'Purchase requisition created', sequence: 1, completedAt: new Date('2026-02-28') },
              { step: 'Purchase order drafted', sequence: 2, completedAt: new Date('2026-03-01') },
              { step: 'Purchase order submitted for approval', sequence: 3, completedAt: new Date('2026-03-01') },
              { step: 'Purchase order approved', sequence: 4, completedAt: new Date('2026-03-02') },
              { step: 'Purchase order issued', sequence: 5, completedAt: new Date('2026-03-02') },
              { step: 'Purchase order sent to supplier', sequence: 6 },
            ],
          },
        },
      });
    }

    let shipment = await prisma.importShipment.findUnique({ where: { reference: 'SHP-2026-000001' } });
    if (!shipment) {
      shipment = await prisma.importShipment.create({
        data: {
          reference: 'SHP-2026-000001',
          supplierId: supplier.id,
          purchaseOrderId: purchaseOrder.id,
          supplierOrderRef: purchaseOrder.number,
          shippingMethod: 'SEA',
          shippingCompany: 'Maersk',
          trackingNumber: 'MSK-449201',
          currentLocation: 'Port Qasim',
          destinationWarehouse: 'Karachi Bonded Warehouse',
          expectedArrival: new Date('2026-04-12'),
          currency: 'USD',
          exchangeRate: 278.5,
          status: ShipmentStatus.IN_TRANSIT,
          lines: {
            create: [
              {
                lineNo: 1,
                productId: product.id,
                variantId: variant.id,
                description: product.name,
                orderedQty: 500,
                unitPrice: 12.5,
                unit: 'BOX',
              },
            ],
          },
        },
      });
    } else if (!shipment.purchaseOrderId) {
      shipment = await prisma.importShipment.update({
        where: { id: shipment.id },
        data: { purchaseOrderId: purchaseOrder.id },
      });
    }

    await prisma.letterOfCredit.upsert({
      where: { reference: 'LC-2026-003' },
      update: {},
      create: {
        reference: 'LC-2026-003',
        bankName: 'MCB Bank',
        issueDate: new Date('2026-02-20'),
        expiryDate: new Date('2026-05-31'),
        amount: 48500,
        currency: 'USD',
        beneficiary: supplier.name,
        purchaseOrderId: purchaseOrder.id,
        shipmentId: shipment.id,
        supplierId: supplier.id,
        status: LetterOfCreditStatus.ACTIVE,
        paymentStatus: 'Pending documents',
      },
    });

    const existingDelivery = await prisma.delivery.findUnique({ where: { reference: 'DLV-2026-0001' } });
    if (!existingDelivery) {
      await prisma.delivery.create({
        data: {
          reference: 'DLV-2026-0001',
          purchaseOrderId: purchaseOrder.id,
          warehouseId: whLhr.id,
          status: DeliveryStatus.PENDING,
          challanNo: 'CH-7781',
          deliveryLocation: 'Lahore Central Warehouse',
          expectedArrival: new Date('2026-04-20'),
          lines: {
            create: [
              {
                variantId: variant.id,
                quantity: 100,
                unit: 'BOX',
              },
            ],
          },
        },
      });
    }

    await prisma.expense.upsert({
      where: { reference: 'EXP-2026-0041' },
      update: {},
      create: {
        reference: 'EXP-2026-0041',
        category: ExpenseCategory.TENDER_FEES,
        description: 'Tender participation fee',
        tenderId: tender.id,
        expenseDate: new Date('2026-03-02'),
        amount: 25000,
        status: ExpenseStatus.PAID,
        paymentMethod: 'Bank transfer',
      },
    });

    await prisma.expense.upsert({
      where: { reference: 'EXP-2026-0042' },
      update: {},
      create: {
        reference: 'EXP-2026-0042',
        category: ExpenseCategory.CDR_CHARGES,
        description: 'CDR bank charges',
        tenderId: tender.id,
        expenseDate: new Date('2026-03-08'),
        amount: 12500,
        status: ExpenseStatus.PENDING_APPROVAL,
        paymentMethod: 'Bank transfer',
      },
    });
  }

  await prisma.numberSequence.upsert({
    where: { key: 'SHIPMENT:2026' },
    update: {},
    create: { key: 'SHIPMENT:2026', prefix: 'SHP', year: 2026, nextValue: 2, padLength: 6 },
  });
  await prisma.numberSequence.upsert({
    where: { key: 'TENDER:2026' },
    update: {},
    create: { key: 'TENDER:2026', prefix: 'TND', year: 2026, nextValue: 2, padLength: 6 },
  });
  await prisma.numberSequence.upsert({
    where: { key: 'PO:2026' },
    update: {},
    create: { key: 'PO:2026', prefix: 'PO', year: 2026, nextValue: 2, padLength: 4 },
  });
  await prisma.numberSequence.upsert({
    where: { key: 'EXPENSE:2026' },
    update: {},
    create: { key: 'EXPENSE:2026', prefix: 'EXP', year: 2026, nextValue: 43, padLength: 4 },
  });
  await prisma.numberSequence.upsert({
    where: { key: 'LC:2026' },
    update: {},
    create: { key: 'LC:2026', prefix: 'LC', year: 2026, nextValue: 4, padLength: 3 },
  });

  console.log('Seed complete. Demo login: owner@saru.demo / Demo@1234');
  console.log(`Warehouse seeded: ${whLhr.code}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
