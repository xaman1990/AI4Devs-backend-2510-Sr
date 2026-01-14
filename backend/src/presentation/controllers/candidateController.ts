import { Request, Response } from 'express';
import { addCandidate, findCandidateById } from '../../application/services/candidateService';
import { updateCandidateStage } from '../../application/services/applicationService';
import { validateUpdateStageData } from '../../application/validator';

export const addCandidateController = async (req: Request, res: Response) => {
    try {
        const candidateData = req.body;
        const candidate = await addCandidate(candidateData);
        res.status(201).json({ message: 'Candidate added successfully', data: candidate });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: 'Error adding candidate', error: error.message });
        } else {
            res.status(400).json({ message: 'Error adding candidate', error: 'Unknown error' });
        }
    }
};

export const getCandidateById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const candidate = await findCandidateById(id);
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export { addCandidate };

export const updateCandidateStageController = async (req: Request, res: Response) => {
    try {
        // Validar parámetro id de la ruta
        const id = parseInt(req.params.id, 10);
        
        if (isNaN(id) || id <= 0) {
            return res.status(400).json({
                error: 'Invalid ID format',
                message: 'Candidate ID must be a valid number greater than 0',
            });
        }

        // Validar body de la request
        if (!req.body) {
            return res.status(400).json({
                error: 'Invalid request data',
                message: 'Request body is required',
            });
        }

        // Validar datos del body
        try {
            validateUpdateStageData(req.body);
        } catch (validationError: any) {
            return res.status(400).json({
                error: 'Invalid request data',
                message: validationError.message,
            });
        }

        const { applicationId, interviewStepId } = req.body;

        // Llamar al servicio
        const result = await updateCandidateStage(id, applicationId, interviewStepId);

        // Retornar respuesta exitosa
        return res.status(200).json({
            message: 'Candidate stage updated successfully',
            data: result,
        });
    } catch (error: unknown) {
        if (error instanceof Error) {
            // Manejar errores específicos
            if (error.message.includes('No candidate found')) {
                return res.status(404).json({
                    error: 'Candidate not found',
                    message: error.message,
                });
            }

            if (error.message.includes('No application found')) {
                return res.status(404).json({
                    error: 'Application not found',
                    message: error.message,
                });
            }

            if (error.message.includes('does not belong to candidate')) {
                return res.status(409).json({
                    error: 'Application mismatch',
                    message: error.message,
                });
            }

            if (error.message.includes('No interview step found')) {
                return res.status(404).json({
                    error: 'Interview step not found',
                    message: error.message,
                });
            }

            if (error.message.includes('does not belong to the same interview flow')) {
                return res.status(400).json({
                    error: 'Invalid interview step',
                    message: error.message,
                });
            }

            // Otros errores
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'An unexpected error occurred while updating candidate stage',
            });
        }

        // Error desconocido
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'An unexpected error occurred while updating candidate stage',
        });
    }
};