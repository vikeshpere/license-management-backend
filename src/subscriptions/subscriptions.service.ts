import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Subscription, SubscriptionStatus } from '../database/entities/subscription.entity';
import { SubscriptionPack } from '../database/entities/subscription-pack.entity';
import { Customer } from '../database/entities/customer.entity';
import { SubscriptionPacksService } from '../subscription-packs/subscription-packs.service';
import { CustomersService } from '../customers/customers.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { Inject, forwardRef } from '@nestjs/common';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    @InjectRepository(SubscriptionPack)
    private packRepository: Repository<SubscriptionPack>,
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    private subscriptionPacksService: SubscriptionPacksService,
    @Inject(forwardRef(() => CustomersService))
    private customersService: CustomersService,
    private auditLogsService: AuditLogsService,
  ) {}

  // Check if customer has active subscription
  async hasActiveSubscription(customerId: number): Promise<boolean> {
    const active = await this.subscriptionRepository.findOne({
      where: {
        customerId,
        status: SubscriptionStatus.ACTIVE,
      },
    });
    return !!active;
  }

  // Get active subscription for customer
  async getActiveSubscription(customerId: number) {
    return this.subscriptionRepository.findOne({
      where: {
        customerId,
        status: SubscriptionStatus.ACTIVE,
      },
      relations: ['pack', 'customer', 'customer.user'],
    });
  }

  // Request subscription (customer)
  async requestSubscription(customerId: number, sku: string, userId?: number) {
    // Find pack by SKU
    const pack = await this.subscriptionPacksService.findBySku(sku);
    if (!pack) {
      throw new NotFoundException('Subscription pack not found');
    }

    // Check if customer already has a pending request for this pack
    const existingRequest = await this.subscriptionRepository.findOne({
      where: {
        customerId,
        packId: pack.id,
        status: SubscriptionStatus.REQUESTED,
      },
    });

    if (existingRequest) {
      throw new BadRequestException('You already have a pending request for this subscription pack');
    }

    // Create subscription request
    // Note: Customer can request a new subscription even if they have an active one
    // The old subscription will be deactivated when the new one is assigned
    const subscription = this.subscriptionRepository.create({
      customerId,
      packId: pack.id,
      status: SubscriptionStatus.REQUESTED,
      requestedAt: new Date(),
    });
    const savedSubscription = await this.subscriptionRepository.save(subscription);

    const subscriptionWithPack = await this.subscriptionRepository.findOne({
      where: { id: savedSubscription.id },
      relations: ['pack'],
    });

    await this.auditLogsService.create({
      userId,
      customerId,
      action: 'subscription_requested',
      entityType: 'subscription',
      entityId: savedSubscription.id,
      newValue: subscriptionWithPack,
    });

    return subscriptionWithPack;
  }

  // Approve subscription (admin)
  async approveSubscription(subscriptionId: number, userId?: number) {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id: subscriptionId },
      relations: ['pack', 'customer'],
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    if (subscription.status !== SubscriptionStatus.REQUESTED) {
      throw new BadRequestException('Only requested subscriptions can be approved');
    }

    subscription.status = SubscriptionStatus.APPROVED;
    subscription.approvedAt = new Date();
    const updated = await this.subscriptionRepository.save(subscription);

    await this.auditLogsService.create({
      userId,
      customerId: subscription.customerId,
      action: 'subscription_approved',
      entityType: 'subscription',
      entityId: subscriptionId,
      oldValue: subscription,
      newValue: updated,
    });

    return updated;
  }

  // Assign subscription (admin) - activates it
  async assignSubscription(customerId: number, packId: number, userId?: number) {
    const pack = await this.subscriptionPacksService.findOne(packId);
    if (!pack) {
      throw new NotFoundException('Subscription pack not found');
    }

    // Check for approved subscription first
    let subscription = await this.subscriptionRepository.findOne({
      where: {
        customerId,
        packId,
        status: SubscriptionStatus.APPROVED,
      },
    });

    // Deactivate any existing active subscription for this customer
    const activeSubscription = await this.getActiveSubscription(customerId);
    if (activeSubscription) {
      activeSubscription.status = SubscriptionStatus.INACTIVE;
      activeSubscription.deactivatedAt = new Date();
      await this.subscriptionRepository.save(activeSubscription);

      await this.auditLogsService.create({
        userId,
        customerId,
        action: 'subscription_deactivated',
        entityType: 'subscription',
        entityId: activeSubscription.id,
        oldValue: { status: SubscriptionStatus.ACTIVE },
        newValue: { status: SubscriptionStatus.INACTIVE },
      });
    }

    if (subscription) {
      // Activate approved subscription
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + pack.validityMonths);

      subscription.status = SubscriptionStatus.ACTIVE;
      subscription.assignedAt = new Date();
      subscription.expiresAt = expiresAt;
      subscription = await this.subscriptionRepository.save(subscription);
    } else {
      // Create new active subscription directly
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + pack.validityMonths);

      subscription = this.subscriptionRepository.create({
        customerId,
        packId,
        status: SubscriptionStatus.ACTIVE,
        requestedAt: new Date(),
        approvedAt: new Date(),
        assignedAt: new Date(),
        expiresAt,
      });
      subscription = await this.subscriptionRepository.save(subscription);
    }

    const subscriptionWithRelations = await this.subscriptionRepository.findOne({
      where: { id: subscription.id },
      relations: ['pack', 'customer'],
    });

    await this.auditLogsService.create({
      userId,
      customerId,
      action: 'subscription_assigned',
      entityType: 'subscription',
      entityId: subscription.id,
      newValue: subscriptionWithRelations,
    });

    return subscriptionWithRelations;
  }

  // Deactivate subscription
  async deactivateSubscription(
    subscriptionId: number,
    customerId?: number,
    userId?: number,
  ) {
    const subscription = await this.subscriptionRepository.findOne({
      where: { id: subscriptionId },
      relations: ['pack', 'customer'],
    });

    if (!subscription) {
      throw new NotFoundException('Subscription not found');
    }

    // Check if customer owns this subscription
    if (customerId && subscription.customerId !== customerId) {
      throw new ForbiddenException('You can only deactivate your own subscription');
    }

    if (subscription.status !== SubscriptionStatus.ACTIVE) {
      throw new BadRequestException('Only active subscriptions can be deactivated');
    }

    subscription.status = SubscriptionStatus.INACTIVE;
    subscription.deactivatedAt = new Date();
    const updated = await this.subscriptionRepository.save(subscription);

    await this.auditLogsService.create({
      userId,
      customerId: subscription.customerId,
      action: 'subscription_deactivated',
      entityType: 'subscription',
      entityId: subscriptionId,
      oldValue: subscription,
      newValue: updated,
    });

    return updated;
  }

  // Get customer's current subscription
  async getCustomerSubscription(customerId: number) {
    // First try to get active subscription
    let subscription = await this.getActiveSubscription(customerId);
    
    // If no active subscription, get the most recent subscription (any status)
    if (!subscription) {
      subscription = await this.subscriptionRepository.findOne({
        where: { customerId },
        relations: ['pack', 'customer', 'customer.user'],
        order: { createdAt: 'DESC' },
      });
    }

    if (!subscription) {
      return { subscription: null };
    }

    const now = new Date();
    const isValid = subscription.expiresAt ? subscription.expiresAt > now : false;

    return {
      subscription: {
        id: subscription.id,
        pack: {
          name: subscription.pack.name,
          sku: subscription.pack.sku,
          price: subscription.pack.price,
          validityMonths: subscription.pack.validityMonths,
        },
        status: subscription.status,
        requestedAt: subscription.requestedAt,
        approvedAt: subscription.approvedAt,
        assignedAt: subscription.assignedAt,
        expiresAt: subscription.expiresAt,
        deactivatedAt: subscription.deactivatedAt,
        is_valid: isValid && subscription.status === SubscriptionStatus.ACTIVE,
      },
    };
  }

  // Get subscription history
  async getSubscriptionHistory(
    customerId: number,
    pagination: PaginationDto,
    sort: 'asc' | 'desc' = 'desc',
  ) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const [history, total] = await this.subscriptionRepository.findAndCount({
      where: { customerId },
      relations: ['pack'],
      skip,
      take: limit,
      order: { createdAt: sort.toUpperCase() as 'ASC' | 'DESC' },
    });

    return {
      history: history.map((sub) => ({
        id: sub.id,
        pack_name: sub.pack.name,
        pack_sku: sub.pack.sku,
        status: sub.status,
        assigned_at: sub.assignedAt,
        expires_at: sub.expiresAt,
        requested_at: sub.requestedAt,
        deactivated_at: sub.deactivatedAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Admin: List all subscriptions
  async findAll(pagination: PaginationDto, status?: SubscriptionStatus) {
    const { page = 1, limit = 10 } = pagination;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const [subscriptions, total] = await this.subscriptionRepository.findAndCount({
      where,
      relations: ['pack', 'customer', 'customer.user'],
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      subscriptions: subscriptions.map((sub) => ({
        id: sub.id,
        customer_id: sub.customerId,
        customer_name: sub.customer?.name || 'N/A',
        customer_email: sub.customer?.user?.email || 'N/A',
        pack_id: sub.packId,
        status: sub.status,
        pack_name: sub.pack.name,
        pack_sku: sub.pack.sku,
        price: sub.pack.price,
        validity_months: sub.pack.validityMonths,
        requested_at: sub.requestedAt,
        approved_at: sub.approvedAt,
        assigned_at: sub.assignedAt,
        expires_at: sub.expiresAt,
        deactivated_at: sub.deactivatedAt,
        created_at: sub.createdAt,
        updated_at: sub.updatedAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Check and expire subscriptions (should be run as a cron job)
  async expireSubscriptions() {
    const now = new Date();
    const expired = await this.subscriptionRepository
      .createQueryBuilder()
      .update(Subscription)
      .set({ status: SubscriptionStatus.EXPIRED })
      .where('status = :status', { status: SubscriptionStatus.ACTIVE })
      .andWhere('expiresAt <= :now', { now })
      .execute();

    return expired;
  }
}
