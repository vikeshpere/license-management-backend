import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, In } from 'typeorm';
import { Customer } from '../database/entities/customer.entity';
import { Subscription, SubscriptionStatus } from '../database/entities/subscription.entity';
import { AuditLog } from '../database/entities/audit-log.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async getAdminDashboard() {
    const [
      totalCustomers,
      activeSubscriptions,
      pendingRequests,
    ] = await Promise.all([
      this.customerRepository.count({
        where: { deletedAt: IsNull() },
      }),
      this.subscriptionRepository.count({
        where: { status: SubscriptionStatus.ACTIVE },
      }),
      this.subscriptionRepository.count({
        where: { status: SubscriptionStatus.REQUESTED },
      }),
    ]);

    // Calculate revenue from active subscriptions
    const activeSubs = await this.subscriptionRepository.find({
      where: { status: SubscriptionStatus.ACTIVE },
      relations: ['pack'],
    });

    const totalRevenueValue = activeSubs.reduce((sum, sub) => {
      return sum + Number(sub.pack.price);
    }, 0);

    // Get recent activities
    const recentActivities = await this.auditLogRepository.find({
      take: 10,
      order: { createdAt: 'DESC' },
    });

    // Get customer names for activities
    const customerIds = recentActivities
      .filter(log => log.customerId !== null && log.customerId !== undefined)
      .map(log => log.customerId!)
      .filter((id, index, self) => self.indexOf(id) === index)
      .filter((id): id is number => typeof id === 'number');

    const customers = customerIds.length > 0
      ? await this.customerRepository.find({
          where: { id: In(customerIds) },
          select: ['id', 'name'],
        })
      : [];

    const customerMap = new Map(customers.map(c => [c.id, c.name]));

    const activities = recentActivities.map((log) => {
      let pack = null;
      if (log.entityType === 'subscription' && log.newValue) {
        try {
          const newVal = log.newValue as any;
          if (newVal && typeof newVal === 'object' && newVal.pack) {
            pack = newVal.pack.name || null;
          }
        } catch (e) {
          // Ignore parse errors
        }
      }

      return {
        type: log.action,
        customer: log.customerId ? (customerMap.get(log.customerId) || 'Unknown') : 'Unknown',
        pack: pack,
        timestamp: log.createdAt,
      };
    });

    return {
      total_customers: totalCustomers,
      active_subscriptions: activeSubscriptions,
      pending_requests: pendingRequests,
      total_revenue: totalRevenueValue,
      recent_activities: activities,
    };
  }
}
