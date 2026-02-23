import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Seeding database...');

    // ── Users ──────────────────────────────────────────────────────────────
    const adminPassword = await bcrypt.hash('admin123', 12);
    const techPassword = await bcrypt.hash('tech123', 12);

    await prisma.user.upsert({
        where: { email: 'admin@pathlab.com' },
        update: {
            password: adminPassword,
            role: 'ADMIN',
        },
        create: {
            name: 'Admin User',
            email: 'admin@pathlab.com',
            password: adminPassword,
            role: 'ADMIN',
        },
    });

    await prisma.user.upsert({
        where: { email: 'tech@pathlab.com' },
        update: {
            password: techPassword,
            role: 'TECHNICIAN',
        },
        create: {
            name: 'Lab Technician',
            email: 'tech@pathlab.com',
            password: techPassword,
            role: 'TECHNICIAN',
        },
    });
    console.log(`✅ Users: admin@pathlab.com / admin123 | tech@pathlab.com / tech123`);

    // ── Doctors ────────────────────────────────────────────────────────────
    const doctors = await Promise.all([
        prisma.doctor.upsert({
            where: { email: 'dr.sharma@pathlab.com' },
            update: {},
            create: { name: 'Dr. Rajesh Sharma', specialization: 'General Physician', phone: '9876543210', email: 'dr.sharma@pathlab.com', address: '12, MG Road, Mumbai' },
        }),
        prisma.doctor.upsert({
            where: { email: 'dr.patel@pathlab.com' },
            update: {},
            create: { name: 'Dr. Priya Patel', specialization: 'Cardiologist', phone: '9876543211', email: 'dr.patel@pathlab.com', address: '8, Andheri West, Mumbai' },
        }),
        prisma.doctor.upsert({
            where: { email: 'dr.mehta@pathlab.com' },
            update: {},
            create: { name: 'Dr. Anil Mehta', specialization: 'Diabetologist', phone: '9876543212', email: 'dr.mehta@pathlab.com', address: '5, Bandra, Mumbai' },
        }),
    ]);
    console.log(`✅ Doctors: ${doctors.length} seeded`);

    // ── Tests ──────────────────────────────────────────────────────────────
    const testsData = [
        { name: 'Complete Blood Count (CBC)', unit: 'cells/µL', normalRangeMin: 4500, normalRangeMax: 11000, price: 350 },
        { name: 'Blood Glucose Fasting (FBS)', unit: 'mg/dL', normalRangeMin: 70, normalRangeMax: 100, price: 120 },
        { name: 'Blood Glucose Post-Prandial (PPBS)', unit: 'mg/dL', normalRangeMin: 70, normalRangeMax: 140, price: 120 },
        { name: 'HbA1c', unit: '%', normalRangeMin: 4, normalRangeMax: 5.7, price: 600 },
        { name: 'Total Cholesterol', unit: 'mg/dL', normalRangeMin: 0, normalRangeMax: 200, price: 300 },
        { name: 'HDL Cholesterol', unit: 'mg/dL', normalRangeMin: 40, normalRangeMax: 60, price: 300 },
        { name: 'LDL Cholesterol', unit: 'mg/dL', normalRangeMin: 0, normalRangeMax: 100, price: 300 },
        { name: 'Triglycerides', unit: 'mg/dL', normalRangeMin: 0, normalRangeMax: 150, price: 300 },
        { name: 'Serum Creatinine', unit: 'mg/dL', normalRangeMin: 0.6, normalRangeMax: 1.2, price: 200 },
        { name: 'Blood Urea Nitrogen (BUN)', unit: 'mg/dL', normalRangeMin: 7, normalRangeMax: 20, price: 180 },
        { name: 'SGOT (AST)', unit: 'U/L', normalRangeMin: 10, normalRangeMax: 40, price: 250 },
        { name: 'SGPT (ALT)', unit: 'U/L', normalRangeMin: 7, normalRangeMax: 56, price: 250 },
        { name: 'TSH (Thyroid)', unit: 'µIU/mL', normalRangeMin: 0.4, normalRangeMax: 4.0, price: 500 },
        { name: 'Hemoglobin', unit: 'g/dL', normalRangeMin: 12, normalRangeMax: 17, price: 150 },
        { name: 'Vitamin D3', unit: 'ng/mL', normalRangeMin: 20, normalRangeMax: 50, price: 900 },
        { name: 'Vitamin B12', unit: 'pg/mL', normalRangeMin: 200, normalRangeMax: 900, price: 800 },
        { name: 'Uric Acid', unit: 'mg/dL', normalRangeMin: 3.5, normalRangeMax: 7.2, price: 200 },
    ];

    const tests = await Promise.all(
        testsData.map((t) => prisma.test.upsert({ where: { name: t.name }, update: {}, create: t }))
    );
    console.log(`✅ Tests: ${tests.length} seeded`);

    // ── Packages ───────────────────────────────────────────────────────────
    const byName = (names) => tests.filter((t) => names.includes(t.name));

    await Promise.all([
        prisma.package.upsert({
            where: { name: 'Diabetes Profile' },
            update: {},
            create: {
                name: 'Diabetes Profile', description: 'Complete diabetes screening panel', basePrice: 700, discount: 10,
                packageTests: { create: byName(['Blood Glucose Fasting (FBS)', 'Blood Glucose Post-Prandial (PPBS)', 'HbA1c']).map((t) => ({ testId: t.id })) },
            },
        }),
        prisma.package.upsert({
            where: { name: 'Lipid Profile' },
            update: {},
            create: {
                name: 'Lipid Profile', description: 'Complete lipid / cholesterol panel', basePrice: 900, discount: 15,
                packageTests: { create: byName(['Total Cholesterol', 'HDL Cholesterol', 'LDL Cholesterol', 'Triglycerides']).map((t) => ({ testId: t.id })) },
            },
        }),
        prisma.package.upsert({
            where: { name: 'Liver Function Test (LFT)' },
            update: {},
            create: {
                name: 'Liver Function Test (LFT)', description: 'Liver enzyme & kidney function panel', basePrice: 600, discount: 5,
                packageTests: { create: byName(['SGOT (AST)', 'SGPT (ALT)', 'Serum Creatinine']).map((t) => ({ testId: t.id })) },
            },
        }),
        prisma.package.upsert({
            where: { name: 'Full Body Checkup' },
            update: {},
            create: {
                name: 'Full Body Checkup', description: 'Comprehensive annual health screening', basePrice: 2500, discount: 20,
                packageTests: { create: byName(['Complete Blood Count (CBC)', 'Blood Glucose Fasting (FBS)', 'TSH (Thyroid)', 'Hemoglobin', 'Vitamin D3', 'Vitamin B12']).map((t) => ({ testId: t.id })) },
            },
        }),
    ]);
    console.log(`✅ Packages: 4 seeded`);

    console.log('\n🎉 Seeding complete!');
    console.log('   Admin:      admin@pathlab.com / admin123');
    console.log('   Technician: tech@pathlab.com  / tech123');
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
