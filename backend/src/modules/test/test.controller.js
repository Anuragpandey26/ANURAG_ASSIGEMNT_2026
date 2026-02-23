import { testService } from './test.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { successResponse, createdResponse } from '../../shared/utils/response.js';

export class TestController {
    getAll = asyncHandler(async (req, res) => {
        const tests = await testService.findAll(req.query.search);
        return successResponse(res, tests, 'Tests fetched');
    });

    getById = asyncHandler(async (req, res) => {
        const test = await testService.findById(req.params.id);
        return successResponse(res, test, 'Test fetched');
    });

    create = asyncHandler(async (req, res) => {
        const test = await testService.create(req.body);
        return createdResponse(res, test, 'Test created successfully');
    });

    update = asyncHandler(async (req, res) => {
        const test = await testService.update(req.params.id, req.body);
        return successResponse(res, test, 'Test updated');
    });

    remove = asyncHandler(async (req, res) => {
        await testService.remove(req.params.id);
        return successResponse(res, null, 'Test deleted');
    });
}

export const testController = new TestController();
