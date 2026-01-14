import { PrismaClient, Prisma } from '@prisma/client';
import { Position } from '../../domain/models/Position';

const prisma = new PrismaClient();

export const getPositionById = async (positionId: number) => {
    try {
        const position = await Position.findOne(positionId);
        return position;
    } catch (error) {
        console.error('Error al buscar la posición:', error);
        throw new Error('Error al recuperar la posición');
    }
};

export const getPositionCandidates = async (positionId: number) => {
    try {
        // Validar que la posición existe
        const position = await prisma.position.findUnique({
            where: { id: positionId },
            select: {
                id: true,
                title: true,
            },
        });

        if (!position) {
            throw new Error(`No position found with id: ${positionId}`);
        }

        // Obtener aplicaciones con todas las relaciones necesarias
        const applications = await prisma.application.findMany({
            where: {
                positionId: positionId,
            },
            include: {
                candidate: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
                interviewStep: {
                    include: {
                        interviewType: {
                            select: {
                                id: true,
                                name: true,
                                description: true,
                            },
                        },
                    },
                },
                interviews: {
                    select: {
                        id: true,
                        interviewDate: true,
                        score: true,
                        result: true,
                        interviewStep: {
                            select: {
                                name: true,
                            },
                        },
                    },
                    orderBy: {
                        interviewDate: 'desc',
                    },
                },
            },
            orderBy: {
                applicationDate: 'desc',
            },
        });

        // Formatear respuesta
        const candidates = applications.map((application) => {
            // Calcular puntuación media solo de entrevistas con score
            const interviewsWithScore = application.interviews.filter(
                (interview) => interview.score !== null && interview.score !== undefined
            );

            const averageScore =
                interviewsWithScore.length > 0
                    ? interviewsWithScore.reduce((sum, interview) => sum + (interview.score || 0), 0) /
                      interviewsWithScore.length
                    : null;

            return {
                candidateId: application.candidate.id,
                fullName: `${application.candidate.firstName} ${application.candidate.lastName}`,
                email: application.candidate.email,
                applicationId: application.id,
                applicationDate: application.applicationDate,
                currentInterviewStep: application.interviewStep
                    ? {
                          id: application.interviewStep.id,
                          name: application.interviewStep.name,
                          orderIndex: application.interviewStep.orderIndex,
                          interviewType: application.interviewStep.interviewType,
                      }
                    : null,
                averageScore: averageScore !== null ? Number(averageScore.toFixed(2)) : null,
                totalInterviews: application.interviews.length,
                interviews: application.interviews.map((interview) => ({
                    id: interview.id,
                    interviewDate: interview.interviewDate,
                    score: interview.score,
                    result: interview.result,
                    interviewStepName: interview.interviewStep.name,
                })),
            };
        });

        return {
            positionId: position.id,
            positionTitle: position.title,
            totalCandidates: candidates.length,
            candidates,
        };
    } catch (error: any) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') {
                throw new Error(`No position found with id: ${positionId}`);
            }
        }
        if (error.message && error.message.includes('No position found')) {
            throw error;
        }
        console.error('Error al obtener candidatos de la posición:', error);
        throw new Error('Error al recuperar los candidatos de la posición');
    }
};

