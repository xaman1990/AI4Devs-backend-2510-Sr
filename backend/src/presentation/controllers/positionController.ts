import { Request, Response } from 'express';
import { getPositionCandidates } from '../../application/services/positionService';
import { validatePositionId } from '../../application/validator';

export const getPositionCandidatesController = async (req: Request, res: Response) => {
    try {
        // Validar parámetro id de la ruta
        const id = parseInt(req.params.id, 10);
        
        if (isNaN(id)) {
            return res.status(400).json({
                error: 'Invalid ID format',
                message: 'Position ID must be a valid number',
            });
        }

        // Validar que el ID sea válido usando la función de validación
        try {
            validatePositionId(id);
        } catch (validationError: any) {
            return res.status(400).json({
                error: 'Invalid ID format',
                message: validationError.message,
            });
        }

        // Llamar al servicio
        const result = await getPositionCandidates(id);

        // Retornar respuesta exitosa
        return res.status(200).json(result);
    } catch (error: unknown) {
        if (error instanceof Error) {
            // Manejar error 404 si la posición no existe
            if (error.message.includes('No position found')) {
                return res.status(404).json({
                    error: 'Position not found',
                    message: error.message,
                });
            }

            // Otros errores
            return res.status(500).json({
                error: 'Internal Server Error',
                message: 'An unexpected error occurred while retrieving candidates',
            });
        }

        // Error desconocido
        return res.status(500).json({
            error: 'Internal Server Error',
            message: 'An unexpected error occurred while retrieving candidates',
        });
    }
};

