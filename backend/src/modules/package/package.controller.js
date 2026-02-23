import { packageService } from './package.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { successResponse, createdResponse } from '../../shared/utils/response.js';

export class PackageController {
    getAll = asyncHandler(async (req, res) => {
        const packages = await packageService.findAll(req.query.search);
        return successResponse(res, packages, 'Packages fetched');
    });

    getById = asyncHandler(async (req, res) => {
        const pkg = await packageService.findById(req.params.id);
        return successResponse(res, pkg, 'Package fetched');
    });

    create = asyncHandler(async (req, res) => {
        const pkg = await packageService.create(req.body);
        return createdResponse(res, pkg, 'Package created');
    });

    update = asyncHandler(async (req, res) => {
        const pkg = await packageService.update(req.params.id, req.body);
        return successResponse(res, pkg, 'Package updated');
    });

    applyDiscount = asyncHandler(async (req, res) => {
        const pkg = await packageService.applyDiscount(req.params.id, req.body.discount);
        return successResponse(res, pkg, 'Discount applied');
    });

    remove = asyncHandler(async (req, res) => {
        await packageService.remove(req.params.id);
        return successResponse(res, null, 'Package deleted');
    });
}

export const packageController = new PackageController();
