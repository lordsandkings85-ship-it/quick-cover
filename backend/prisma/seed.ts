import { existsSync, readFileSync } from 'fs';
import { resolve } from 'path';
import { PrismaClient, InsuranceCategory } from '@prisma/client';
import { hashPassword } from '../src/common/crypto.util';

// Load backend/.env when run via ts-node without overriding existing env vars.
const envPath = resolve(__dirname, '../.env');
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].trim().replace(/^["']|["']$/g, '');
    }
  }
}

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to run development seed in production environment.');
  }

  const roles = [
    { code: 'SUPER_ADMIN', name: 'Super Administrator' },
    { code: 'ORGANIZATION_ADMIN', name: 'Organization Administrator' },
    { code: 'ADMIN', name: 'Platform Administrator' },
    { code: 'INSURANCE_MANAGER', name: 'Insurance Manager' },
    { code: 'SALES_EXECUTIVE', name: 'Sales Executive' },
    { code: 'UNDERWRITER', name: 'Underwriter' },
    { code: 'CLAIMS_MANAGER', name: 'Claims Manager' },
    { code: 'CLAIMS_EXECUTIVE', name: 'Claims Executive' },
    { code: 'CUSTOMER_SUPPORT', name: 'Customer Support' },
    { code: 'FINANCE_EXECUTIVE', name: 'Finance Executive' },
    { code: 'FINANCE_MANAGER', name: 'Finance Manager' },
    { code: 'SUPPORT_MANAGER', name: 'Support Manager' },
    { code: 'OPERATIONS_MANAGER', name: 'Operations Manager' },
    { code: 'AUDITOR', name: 'Compliance Auditor' },
    { code: 'AGENT', name: 'POSP Agent' },
    { code: 'CUSTOMER', name: 'Customer' },
  ];

  for (const r of roles) {
    await prisma.role.upsert({
      where: { code: r.code },
      update: {},
      create: r,
    });
  }

  const permissions = [
    { code: 'quotes:create', module: 'quotes' },
    { code: 'policies:issue', module: 'policies' },
    { code: 'policies:read', module: 'policies' },
    { code: 'claims:read', module: 'claims' },
    { code: 'claims:verify', module: 'claims' },
    { code: 'claims:approve', module: 'claims' },
    { code: 'payments:refund', module: 'payments' },
    { code: 'agents:verify', module: 'agents' },
    { code: 'commissions:approve', module: 'commissions' },
    { code: 'reports:export', module: 'reports' },
    { code: 'settings:write', module: 'settings' },
  ];

  for (const p of permissions) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: {},
      create: p,
    });
  }

  const insurer = await prisma.insuranceCompany.upsert({
    where: { code: 'QUICKCOVER_SANDBOX' },
    update: {},
    create: {
      code: 'QUICKCOVER_SANDBOX',
      name: 'QuickCover Partner Insurer (Sandbox Adapter)',
      apiAdapterKey: 'sandbox',
      isActive: true,
    },
  });

  const products: { code: string; name: string; category: InsuranceCategory; gstRatePct: number; taxTreatment: string }[] = [
    { code: 'CAR_COMP', name: 'Comprehensive Car Insurance', category: 'MOTOR', gstRatePct: 18, taxTreatment: 'STANDARD_GST_VERIFY_REGULATIONS' },
    { code: 'BIKE_COMP', name: 'Two-Wheeler Insurance', category: 'MOTOR', gstRatePct: 18, taxTreatment: 'STANDARD_GST_VERIFY_REGULATIONS' },
    { code: 'HEALTH_INF', name: 'Health Infinity Wallet', category: 'HEALTH', gstRatePct: 0, taxTreatment: 'PRODUCT_SPECIFIC_VERIFY_GST_COUNCIL' },
    { code: 'TRAVEL_INT', name: 'International Travel Insurance', category: 'TRAVEL', gstRatePct: 0, taxTreatment: 'PRODUCT_SPECIFIC_VERIFY_GST_COUNCIL' },
    { code: 'HOME_STD', name: 'Home Structure & Contents', category: 'HOME', gstRatePct: 18, taxTreatment: 'STANDARD_GST_VERIFY_REGULATIONS' },
    { code: 'TERM_PLUS', name: 'Glow Plus Term Life', category: 'LIFE', gstRatePct: 0, taxTreatment: 'PRODUCT_SPECIFIC_VERIFY_GST_COUNCIL' },
  ];

  for (const prod of products) {
    await prisma.insuranceProduct.upsert({
      where: { code: prod.code },
      update: {},
      create: { ...prod, insurerId: insurer.id },
    });
  }

  await prisma.systemSetting.upsert({
    where: { key: 'quote_expiry_hours' },
    update: {},
    create: {
      key: 'quote_expiry_hours',
      value: { hours: 48 },
      description: 'Default validity window for generated quotations.',
    },
  });

  // Optional env-driven provisioning for Admin & Employee login credentials.
  // Never hardcode passwords in source code; set SEED_* variables in backend/.env.
  const seedAdminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const seedAdminPhone = process.env.SEED_ADMIN_PHONE?.trim() || '9000000001';
  const seedAdminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (seedAdminEmail && seedAdminPassword && seedAdminPassword.length >= 8) {
    const adminRole = await prisma.role.findUnique({ where: { code: 'ADMIN' } });
    const adminUser = await prisma.user.upsert({
      where: { email: seedAdminEmail },
      update: { passwordHash: hashPassword(seedAdminPassword), userType: 'ADMIN', isActive: true },
      create: {
        email: seedAdminEmail,
        phone: seedAdminPhone,
        passwordHash: hashPassword(seedAdminPassword),
        userType: 'ADMIN',
        isActive: true,
      },
    });
    if (adminRole) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
        update: {},
        create: { userId: adminUser.id, roleId: adminRole.id },
      });
    }
    console.log(`Seeded ADMIN login for ${seedAdminEmail}.`);
  }

  const seedEmpEmail = process.env.SEED_EMPLOYEE_EMAIL?.trim().toLowerCase();
  const seedEmpPhone = process.env.SEED_EMPLOYEE_PHONE?.trim() || '9000000002';
  const seedEmpPassword = process.env.SEED_EMPLOYEE_PASSWORD;
  if (seedEmpEmail && seedEmpPassword && seedEmpPassword.length >= 8) {
    const empRole = await prisma.role.findUnique({ where: { code: 'CLAIMS_EXECUTIVE' } });
    const empUser = await prisma.user.upsert({
      where: { email: seedEmpEmail },
      update: { passwordHash: hashPassword(seedEmpPassword), userType: 'EMPLOYEE', isActive: true },
      create: {
        email: seedEmpEmail,
        phone: seedEmpPhone,
        passwordHash: hashPassword(seedEmpPassword),
        userType: 'EMPLOYEE',
        isActive: true,
      },
    });
    await prisma.employee.upsert({
      where: { userId: empUser.id },
      update: {},
      create: {
        userId: empUser.id,
        employeeCode: 'EMP-001',
        fullName: 'QuickCover Operations Executive',
        designation: 'Claims Executive',
        department: 'Claims Operations',
      },
    });
    if (empRole) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: empUser.id, roleId: empRole.id } },
        update: {},
        create: { userId: empUser.id, roleId: empRole.id },
      });
    }
    console.log(`Seeded EMPLOYEE login for ${seedEmpEmail}.`);
  }

  const seedAgentEmail = process.env.SEED_AGENT_EMAIL?.trim().toLowerCase();
  const seedAgentPhone = process.env.SEED_AGENT_PHONE?.trim() || '9000000003';
  const seedAgentPassword = process.env.SEED_AGENT_PASSWORD;
  if (seedAgentEmail && seedAgentPassword && seedAgentPassword.length >= 8) {
    const agentRole = await prisma.role.findUnique({ where: { code: 'AGENT' } });
    const agentUser = await prisma.user.upsert({
      where: { email: seedAgentEmail },
      update: { passwordHash: hashPassword(seedAgentPassword), userType: 'AGENT', isActive: true },
      create: {
        email: seedAgentEmail,
        phone: seedAgentPhone,
        passwordHash: hashPassword(seedAgentPassword),
        userType: 'AGENT',
        isActive: true,
      },
    });
    await prisma.agent.upsert({
      where: { userId: agentUser.id },
      update: {},
      create: {
        userId: agentUser.id,
        agentCode: 'AGT-001',
        fullName: 'QuickCover Local POSP Agent',
        verificationStatus: 'PENDING',
      },
    });
    if (agentRole) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: agentUser.id, roleId: agentRole.id } },
        update: {},
        create: { userId: agentUser.id, roleId: agentRole.id },
      });
    }
    console.log(`Seeded AGENT login for ${seedAgentEmail}.`);
  }

  console.log('Development seed completed (no fake production metrics seeded).');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
