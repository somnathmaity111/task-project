import type { Task } from '@prisma/client';
import { BaseRepository } from '../../core/base';
import { prisma } from '../../core/prisma';
import type { TaskStatus } from '../../types';

export class TaskRepository extends BaseRepository<Task, typeof prisma.task> {
  constructor() {
    super(prisma.task);
  }

  async create(data: {
    taskId: string;
    taskType: string;
    taskDetails: object;
    assignedNodeId: string;
    status: string;
  }) {
    return this.getDelegate().create({ data });
  }

  async findByTaskId(taskId: string) {
    return this.getDelegate().findUnique({ where: { taskId } });
  }

  async findManyByAssignedNode(assignedNodeId: string, status?: TaskStatus) {
    return this.getDelegate().findMany({
      where: {
        assignedNodeId,
        ...(status ? { status } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(
    taskId: string,
    data: {
      status: string;
      version: number;
      startedAt?: Date;
      completedAt?: Date;
      timeoutAt?: Date | null;
    }
  ) {
    return this.getDelegate().update({
      where: { taskId },
      data,
    });
  }

  async reassign(taskId: string, newAssignedNodeId: string, version: number) {
    return this.getDelegate().update({
      where: { taskId },
      data: {
        assignedNodeId: newAssignedNodeId,
        timeoutAt: null,
        version,
      },
    });
  }

  async findTimedOut() {
    return this.getDelegate().findMany({
      where: {
        status: 'in_progress',
        timeoutAt: { lt: new Date() },
      },
      orderBy: { timeoutAt: 'asc' },
    });
  }
}
