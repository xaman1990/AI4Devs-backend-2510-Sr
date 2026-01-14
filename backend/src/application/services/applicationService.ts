import { PrismaClient, Prisma } from '@prisma/client';
import { Candidate } from '../../domain/models/Candidate';

const prisma = new PrismaClient();

export const updateCandidateStage = async (
    candidateId: number,
    applicationId: number,
    interviewStepId: number
) => {
    try {
        // Validar que el candidato existe
        const candidate = await Candidate.findOne(candidateId);
        if (!candidate) {
            throw new Error(`No candidate found with id: ${candidateId}`);
        }

        // Validar que la aplicación existe
        const application = await prisma.application.findUnique({
            where: { id: applicationId },
            include: {
                position: {
                    select: {
                        id: true,
                        title: true,
                        interviewFlowId: true,
                    },
                },
                interviewStep: {
                    select: {
                        id: true,
                        name: true,
                        orderIndex: true,
                    },
                },
            },
        });

        if (!application) {
            throw new Error(`No application found with id: ${applicationId} for candidate ${candidateId}`);
        }

        // Validar que la aplicación pertenece al candidato (seguridad)
        if (application.candidateId !== candidateId) {
            throw new Error(`Application ${applicationId} does not belong to candidate ${candidateId}`);
        }

        // Guardar el paso anterior para la respuesta
        const previousInterviewStep = application.interviewStep
            ? {
                  id: application.interviewStep.id,
                  name: application.interviewStep.name,
                  orderIndex: application.interviewStep.orderIndex,
              }
            : null;

        // Validar que el paso de entrevista existe
        const interviewStep = await prisma.interviewStep.findUnique({
            where: { id: interviewStepId },
            include: {
                interviewType: {
                    select: {
                        id: true,
                        name: true,
                        description: true,
                    },
                },
            },
        });

        if (!interviewStep) {
            throw new Error(`No interview step found with id: ${interviewStepId}`);
        }

        // Validar que el paso pertenece al mismo InterviewFlow que la posición (validación de negocio)
        if (interviewStep.interviewFlowId !== application.position.interviewFlowId) {
            throw new Error(
                `Interview step ${interviewStepId} does not belong to the same interview flow as the position's flow`
            );
        }

        // Actualizar la aplicación usando transacción para garantizar atomicidad
        const updatedApplication = await prisma.$transaction(async (tx) => {
            return await tx.application.update({
                where: { id: applicationId },
                data: {
                    currentInterviewStep: interviewStepId,
                },
                include: {
                    candidate: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                        },
                    },
                    position: {
                        select: {
                            id: true,
                            title: true,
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
                },
            });
        });

        // Formatear respuesta
        return {
            applicationId: updatedApplication.id,
            candidateId: updatedApplication.candidateId,
            candidateName: `${updatedApplication.candidate.firstName} ${updatedApplication.candidate.lastName}`,
            positionId: updatedApplication.positionId,
            positionTitle: updatedApplication.position.title,
            previousInterviewStep,
            currentInterviewStep: {
                id: updatedApplication.interviewStep.id,
                name: updatedApplication.interviewStep.name,
                orderIndex: updatedApplication.interviewStep.orderIndex,
                interviewType: updatedApplication.interviewStep.interviewType,
            },
            updatedAt: new Date(),
        };
    } catch (error: any) {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2025') {
                throw new Error(`Record not found: ${error.meta?.cause || 'Unknown record'}`);
            }
            if (error.code === 'P2003') {
                throw new Error(`Foreign key constraint failed: ${error.meta?.field_name || 'Unknown field'}`);
            }
        }
        if (error.message) {
            throw error;
        }
        console.error('Error al actualizar la etapa del candidato:', error);
        throw new Error('Error al actualizar la etapa del candidato');
    }
};
