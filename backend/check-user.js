import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import 'dotenv/config';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    const user = await prisma.user.findFirst({
        where: { role: 'TECHNICIAN' }
    });
    console.log('User Email:', JSON.stringify(user?.email));
    console.log('User Email Length:', user?.email?.length);
    if (user) {
        const bcrypt = (await import('bcryptjs')).default;
        const isMatch = await bcrypt.compare('tech123', user.password);
        console.log('Password "tech123" matches:', isMatch);
    }
}

main()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
