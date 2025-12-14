import 'reflect-metadata';
import { AppDataSource } from './data-source';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './entities/user.entity';
import { Customer } from './entities/customer.entity';
import { SubscriptionPack } from './entities/subscription-pack.entity';
import { Subscription, SubscriptionStatus } from './entities/subscription.entity';

async function seed() {
  await AppDataSource.initialize();

  const userRepository = AppDataSource.getRepository(User);
  const customerRepository = AppDataSource.getRepository(Customer);
  const packRepository = AppDataSource.getRepository(SubscriptionPack);
  const subscriptionRepository = AppDataSource.getRepository(Subscription);

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  let admin = await userRepository.findOne({ where: { email: 'admin@example.com' } });
  if (!admin) {
    admin = userRepository.create({
      email: 'admin@example.com',
      passwordHash: adminPassword,
      role: UserRole.ADMIN,
    });
    admin = await userRepository.save(admin);
    console.log('Admin user created:', admin.email);
  }

  // Create customer user
  const customerPassword = await bcrypt.hash('customer123', 10);
  let customerUser = await userRepository.findOne({ where: { email: 'customer@example.com' } });
  if (!customerUser) {
    customerUser = userRepository.create({
      email: 'customer@example.com',
      passwordHash: customerPassword,
      role: UserRole.CUSTOMER,
    });
    customerUser = await userRepository.save(customerUser);

    const customer = customerRepository.create({
      userId: customerUser.id,
      name: 'John Doe',
      phone: '+1234567890',
    });
    await customerRepository.save(customer);
    console.log('Customer user created:', customerUser.email);
  }

  // Create subscription packs
  let premiumPack = await packRepository.findOne({ where: { sku: 'premium-plan' } });
  if (!premiumPack) {
    premiumPack = packRepository.create({
      name: 'Premium Plan',
      description: 'Full access to all features',
      sku: 'premium-plan',
      price: 29.99,
      validityMonths: 12,
    });
    premiumPack = await packRepository.save(premiumPack);
  }

  let basicPack = await packRepository.findOne({ where: { sku: 'basic-plan' } });
  if (!basicPack) {
    basicPack = packRepository.create({
      name: 'Basic Plan',
      description: 'Basic features access',
      sku: 'basic-plan',
      price: 9.99,
      validityMonths: 1,
    });
    basicPack = await packRepository.save(basicPack);
  }

  let proPack = await packRepository.findOne({ where: { sku: 'pro-plan' } });
  if (!proPack) {
    proPack = packRepository.create({
      name: 'Pro Plan',
      description: 'Professional features access',
      sku: 'pro-plan',
      price: 19.99,
      validityMonths: 6,
    });
    proPack = await packRepository.save(proPack);
  }

  console.log('Subscription packs created:', {
    premium: premiumPack.sku,
    basic: basicPack.sku,
    pro: proPack.sku,
  });

  // Create a sample subscription for the customer
  const customer = await customerRepository.findOne({
    where: { userId: customerUser.id },
  });

  if (customer) {
    const existingSubscription = await subscriptionRepository.findOne({
      where: {
        customerId: customer.id,
        status: SubscriptionStatus.ACTIVE,
      },
    });

    if (!existingSubscription) {
      const expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);

      const subscription = subscriptionRepository.create({
        customerId: customer.id,
        packId: premiumPack.id,
        status: SubscriptionStatus.ACTIVE,
        requestedAt: new Date(),
        approvedAt: new Date(),
        assignedAt: new Date(),
        expiresAt,
      });
      await subscriptionRepository.save(subscription);
      console.log('Sample subscription created:', subscription.id);
    }
  }

  await AppDataSource.destroy();
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

