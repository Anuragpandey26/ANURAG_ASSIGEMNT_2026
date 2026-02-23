import 'dotenv/config';
import app from './app.js';
import { config } from './config/index.js';
import { logger } from './config/logger.js';
import prisma from './config/prisma.js';

const startServer = async () => {
    try {
        // Test database connection
        await prisma.$connect();
        logger.info('Database connected successfully');

        app.listen(config.port, () => {
            logger.info(`PathLab Server running on http://localhost:${config.port}`);
            logger.info(`Environment: ${config.nodeEnv}`);
        });
    } catch (error) {
        logger.error('Failed to start server:', error);
        await prisma.$disconnect();
        process.exit(1);
    }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
    logger.info('SIGTERM received. Shutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
});

process.on('SIGINT', async () => {
    logger.info('SIGINT received. Shutting down gracefully...');
    await prisma.$disconnect();
    process.exit(0);
});

startServer();
