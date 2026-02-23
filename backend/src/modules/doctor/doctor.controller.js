import { doctorService } from './doctor.service.js';
import { asyncHandler } from '../../shared/utils/asyncHandler.js';
import { successResponse, createdResponse } from '../../shared/utils/response.js';

export class DoctorController {
    getAll = asyncHandler(async (req, res) => {
        const { search = '' } = req.query;
        const doctors = await doctorService.findAll(search);
        return successResponse(res, doctors, 'Doctors fetched');
    });

    getById = asyncHandler(async (req, res) => {
        const doctor = await doctorService.findById(req.params.id);
        return successResponse(res, doctor, 'Doctor fetched');
    });

    create = asyncHandler(async (req, res) => {
        const doctor = await doctorService.create(req.body);
        return createdResponse(res, doctor, 'Doctor added successfully');
    });

    update = asyncHandler(async (req, res) => {
        const doctor = await doctorService.update(req.params.id, req.body);
        return successResponse(res, doctor, 'Doctor updated');
    });

    remove = asyncHandler(async (req, res) => {
        await doctorService.remove(req.params.id);
        return successResponse(res, null, 'Doctor deleted');
    });
}

export const doctorController = new DoctorController();
