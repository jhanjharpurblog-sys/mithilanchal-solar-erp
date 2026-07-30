import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./src/db/schema";
import bcrypt from "bcryptjs";

const sqlite = new Database("erp.db");
const db = drizzle(sqlite, { schema });

async function seed() {
  console.log("Seeding database...");
  
  // Clear tables
  sqlite.exec(`
    DELETE FROM sales_invoice_items;
    DELETE FROM sales_invoices;
    DELETE FROM purchase_invoice_items;
    DELETE FROM purchase_invoices;
    DELETE FROM customers;
    DELETE FROM suppliers;
    DELETE FROM products;
    DELETE FROM ledger_entries;
    DELETE FROM transactions;
    DELETE FROM accounts;
    DELETE FROM account_groups;
    DELETE FROM employees;
    DELETE FROM fixed_assets;
    DELETE FROM users;
    DELETE FROM settings;
    DELETE FROM financial_years;
    DELETE FROM units;
  `);

  console.log("Deleted old data");

  // 1. Seed Default Administrator (Mobile OTP Auth)
  await db.insert(schema.users).values({
    name: "ERP Owner / Admin",
    username: "admin",
    mobileNumber: "9525581770",
    phone: "9525581770",
    passwordHash: "OTP_AUTH_ONLY",
    role: "ADMIN",
    isActive: true,
  });
  console.log("Seeded default owner/admin with mobile +91 9525581770");

  // 2. Seed Default Company Settings
  await db.insert(schema.settings).values({
    companyName: "Mithilanchal Solar",
    companyAddress: "Main Road, Jhanjharpur, Bihar",
    companyGstin: "10AAAAA1111A1Z1",
    companyPhone: "+91 9999999999",
    companyEmail: "info@mithilanchalsolar.com",
    financialYear: "2026-2027",
    gstRate: 18,
    gstEnabled: true,
    invoicePrefix: "MS-",
    invoiceStartNumber: 1,
    currency: "INR",
    theme: "light",
    backupInterval: "Daily"
  });
  console.log("Seeded default company settings");

  // 3. Seed Default Financial Year
  await db.insert(schema.financialYears).values({
    startDate: "2026-04-01",
    endDate: "2027-03-31",
    isActive: true,
    isClosed: false,
  });
  console.log("Seeded default financial year 2026-2027");

  // 4. Seed Default Units
  const unitNos = await db.insert(schema.units).values({ name: "Nos", isActive: true }).returning();
  await db.insert(schema.units).values([
    { name: "Set", isActive: true },
    { name: "Kg", isActive: true },
    { name: "Box", isActive: true },
    { name: "Pcs", isActive: true },
  ]);
  console.log("Seeded default units");

  // 5. Seed Core Account Groups and Accounts
  const groupAssets = await db.insert(schema.accountGroups).values({ name: 'Current Assets', type: 'Asset' }).returning();
  const groupLiabilities = await db.insert(schema.accountGroups).values({ name: 'Current Liabilities', type: 'Liability' }).returning();
  const groupRevenue = await db.insert(schema.accountGroups).values({ name: 'Direct Income', type: 'Revenue' }).returning();
  const groupExpense = await db.insert(schema.accountGroups).values({ name: 'Indirect Expenses', type: 'Expense' }).returning();
  const groupEquity = await db.insert(schema.accountGroups).values({ name: 'Capital Account', type: 'Equity' }).returning();

  const cashAccount = await db.insert(schema.accounts).values({
    code: '1000', name: 'Cash', groupId: groupAssets[0].id, openingBalance: 0, balanceType: 'Dr', isSystem: true
  }).returning();

  const salesAccount = await db.insert(schema.accounts).values({
    code: '4000', name: 'Sales Account', groupId: groupRevenue[0].id, openingBalance: 0, balanceType: 'Cr', isSystem: true
  }).returning();

  const purchaseAccount = await db.insert(schema.accounts).values({
    code: '5000', name: 'Purchase Account', groupId: groupExpense[0].id, openingBalance: 0, balanceType: 'Dr', isSystem: true
  }).returning();

  console.log("Seeded core account groups and accounts");

  console.log("Database seeded successfully!");
}

seed().catch(console.error);

