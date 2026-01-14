import { Router } from 'express';
import { getPositionCandidatesController } from '../presentation/controllers/positionController';

const router = Router();

router.get('/:id/candidates', async (req, res) => {
    try {
        await getPositionCandidatesController(req, res);
    } catch (error) {
        if (error instanceof Error) {
            res.status(500).send({ message: error.message });
        } else {
            res.status(500).send({ message: 'An unexpected error occurred' });
        }
    }
});

export default router;

