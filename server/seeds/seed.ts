import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Staff } from '../models/Staff.js';
import { Guest } from '../models/Guest.js';
import { RoomType } from '../models/RoomType.js';
import { Room } from '../models/Room.js';
import { Reservation } from '../models/Reservation.js';
import { Invoice } from '../models/Invoice.js';
import { Payment } from '../models/Payment.js';
import { Service } from '../models/Service.js';
import { HousekeepingTask } from '../models/HousekeepingTask.js';
import { MaintenanceRequest } from '../models/MaintenanceRequest.js';
import { Feedback } from '../models/Feedback.js';
import { SystemSetting } from '../models/SystemSetting.js';
import { ActivityLog } from '../models/ActivityLog.js';

export async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    console.log('Database already contains seed data. Skipping seed.');
    return;
  }

  console.log('Seeding LuxuryStay Hospitality Database with demo data...');

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  // 1. Create System Settings
  await SystemSetting.create({
    hotelName: 'LuxuryStay Hospitality',
    contactEmail: 'concierge@luxurystay.com',
    contactPhone: '+1 (800) 555-LUXURY',
    address: '777 Grand Avenue, Beverly Hills, CA 90210',
    currencySymbol: '$',
    currencyCode: 'USD',
    taxPercentage: 12,
    checkInTime: '15:00',
    checkOutTime: '11:00',
    bookingPolicy: 'Credit card required at booking. Full payment collected at check-out.',
    cancellationPolicy: 'Free cancellation up to 48 hours prior to check-in date.',
  });

  // 2. Create Users
  const adminUser = await User.create({
    name: 'Eleanor Vance (Admin)',
    email: 'admin@luxurystay.com',
    password: passwordHash,
    role: 'admin',
    phone: '+1 (555) 100-1111',
    status: 'active',
  });

  const managerUser = await User.create({
    name: 'Arthur Pendelton (Manager)',
    email: 'manager@luxurystay.com',
    password: passwordHash,
    role: 'manager',
    phone: '+1 (555) 200-2222',
    status: 'active',
  });

  const receptionistUser = await User.create({
    name: 'Sophia Thorne (Receptionist)',
    email: 'receptionist@luxurystay.com',
    password: passwordHash,
    role: 'receptionist',
    phone: '+1 (555) 300-3333',
    status: 'active',
  });

  const housekeepingUser = await User.create({
    name: 'Marcus Sterling (Housekeeping)',
    email: 'housekeeping@luxurystay.com',
    password: passwordHash,
    role: 'housekeeping',
    phone: '+1 (555) 400-4444',
    status: 'active',
  });

  const guestUser1 = await User.create({
    name: 'Victoria Montgomery',
    email: 'guest@luxurystay.com',
    password: passwordHash,
    role: 'guest',
    phone: '+1 (555) 500-5555',
    status: 'active',
  });

  const guestUser2 = await User.create({
    name: 'Julian Hayes',
    email: 'julian.hayes@example.com',
    password: passwordHash,
    role: 'guest',
    phone: '+1 (555) 600-6666',
    status: 'active',
  });

  // 3. Create Staff Records
  await Staff.create([
    {
      user: adminUser._id,
      name: adminUser.name,
      email: adminUser.email,
      phone: adminUser.phone,
      role: 'General Manager',
      department: 'Executive',
      joiningDate: new Date('2022-01-15'),
      status: 'active',
    },
    {
      user: managerUser._id,
      name: managerUser.name,
      email: managerUser.email,
      phone: managerUser.phone,
      role: 'Operations Director',
      department: 'Management',
      joiningDate: new Date('2022-06-01'),
      status: 'active',
    },
    {
      user: receptionistUser._id,
      name: receptionistUser.name,
      email: receptionistUser.email,
      phone: receptionistUser.phone,
      role: 'Head Concierge',
      department: 'Front Desk',
      joiningDate: new Date('2023-02-10'),
      status: 'active',
    },
    {
      user: housekeepingUser._id,
      name: housekeepingUser.name,
      email: housekeepingUser.email,
      phone: housekeepingUser.phone,
      role: 'Housekeeping Lead',
      department: 'Housekeeping',
      joiningDate: new Date('2023-04-20'),
      status: 'active',
    },
  ]);

  // 4. Create Guest Records
  const guest1 = await Guest.create({
    user: guestUser1._id,
    name: guestUser1.name,
    email: guestUser1.email,
    phone: guestUser1.phone,
    country: 'United States',
    identificationType: 'Passport',
    identificationNumber: 'US987654321',
    preferences: ['High Floor', 'Quiet Room', 'Extra Pillows', 'Late Checkout'],
    vipStatus: true,
  });

  const guest2 = await Guest.create({
    user: guestUser2._id,
    name: guestUser2.name,
    email: guestUser2.email,
    phone: guestUser2.phone,
    country: 'United Kingdom',
    identificationType: 'Passport',
    identificationNumber: 'UK456789123',
    preferences: ['Ocean View', 'Feather Pillows'],
    vipStatus: false,
  });

  // 5. Create Room Types
  const standardType = await RoomType.create({
    name: 'Standard',
    basePrice: 180,
    capacity: 2,
    description: 'Elegantly appointed room with plush queen bedding, organic cotton linens, and botanical garden views.',
    amenities: ['King Bed', 'High-speed Wi-Fi', 'Smart TV', 'Nespresso Coffee Machine', 'Organic Toiletries'],
    images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=1200&auto=format&fit=crop'],
    sizeSqFt: 350,
  });

  const deluxeType = await RoomType.create({
    name: 'Deluxe',
    basePrice: 280,
    capacity: 3,
    description: 'Spacious sanctuary with panoramic courtyard vistas, marble en-suite bathroom, and cozy seating nook.',
    amenities: ['King Bed', 'Rainfall Shower', 'Private Balcony', 'Mini Bar', '24/7 Room Service', 'Bathrobes & Slippers'],
    images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1200&auto=format&fit=crop'],
    sizeSqFt: 500,
  });

  const suiteType = await RoomType.create({
    name: 'Suite',
    basePrice: 550,
    capacity: 4,
    description: 'Opulent suite featuring a separate parlor, floor-to-ceiling glass, freestanding soaking tub, and priority butler service.',
    amenities: ['Living Room', 'Soaking Tub', 'Butler Service', 'Walk-in Closet', 'Complimentary Champagne', 'Priority Spa Access'],
    images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?q=80&w=1200&auto=format&fit=crop'],
    sizeSqFt: 850,
  });

  const presidentialType = await RoomType.create({
    name: 'Presidential Suite',
    basePrice: 1200,
    capacity: 6,
    description: 'The pinnacle of luxury: penthouse residence with grand piano, dining salon for 8, private terrace spa, and dedicated concierge.',
    amenities: ['Private Terrace', 'Jacuzzi', 'Grand Piano', 'Chef Kitchen', 'Dedicated Chauffeur', 'Private Elevator'],
    images: ['https://images.unsplash.com/photo-1578683010236-d716f9a3f461?q=80&w=1200&auto=format&fit=crop'],
    sizeSqFt: 1800,
  });

  // 6. Create Rooms
  const room101 = await Room.create({
    roomNumber: '101',
    roomType: standardType._id,
    floor: 1,
    capacity: 2,
    pricePerNight: 180,
    description: 'Garden view standard king room',
    amenities: standardType.amenities,
    images: standardType.images,
    status: 'Available',
    isClean: true,
  });

  const room102 = await Room.create({
    roomNumber: '102',
    roomType: standardType._id,
    floor: 1,
    capacity: 2,
    pricePerNight: 180,
    description: 'Garden view standard room with twin beds',
    amenities: standardType.amenities,
    images: standardType.images,
    status: 'Occupied',
    isClean: true,
  });

  const room201 = await Room.create({
    roomNumber: '201',
    roomType: deluxeType._id,
    floor: 2,
    capacity: 3,
    pricePerNight: 280,
    description: 'Deluxe sanctuary room with balcony',
    amenities: deluxeType.amenities,
    images: deluxeType.images,
    status: 'Available',
    isClean: true,
  });

  const room301 = await Room.create({
    roomNumber: '301',
    roomType: suiteType._id,
    floor: 3,
    capacity: 4,
    pricePerNight: 550,
    description: 'Executive Grand Suite',
    amenities: suiteType.amenities,
    images: suiteType.images,
    status: 'Reserved',
    isClean: true,
  });

  const room401 = await Room.create({
    roomNumber: '401',
    roomType: presidentialType._id,
    floor: 4,
    capacity: 6,
    pricePerNight: 1200,
    description: 'Presidential Penthouse Suite',
    amenities: presidentialType.amenities,
    images: presidentialType.images,
    status: 'Available',
    isClean: true,
  });

  const room103 = await Room.create({
    roomNumber: '103',
    roomType: standardType._id,
    floor: 1,
    capacity: 2,
    pricePerNight: 180,
    description: 'Standard room undergoing maintenance',
    amenities: standardType.amenities,
    images: standardType.images,
    status: 'Maintenance',
    isClean: false,
  });

  // 7. Services
  const spaService = await Service.create({
    name: 'Aromatherapy Massage (60 min)',
    description: 'Rejuvenating full body massage with organic botanical essential oils.',
    category: 'Wellness',
    price: 140,
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?q=80&w=800&auto=format&fit=crop',
    status: 'active',
  });

  const diningService = await Service.create({
    name: 'In-Room Gourmet Breakfast',
    description: 'Freshly baked pastries, poached eggs on avocado toast, artisanal coffee and freshly squeezed citrus juices.',
    category: 'Dining',
    price: 45,
    image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?q=80&w=800&auto=format&fit=crop',
    status: 'active',
  });

  const airportService = await Service.create({
    name: 'Luxury Airport Transfer',
    description: 'Private chauffeur service in a Mercedes Maybach with chilled sparkling water.',
    category: 'Transport',
    price: 120,
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?q=80&w=800&auto=format&fit=crop',
    status: 'active',
  });

  // 8. Create Reservations
  const now = new Date();
  const checkIn1 = new Date(now);
  checkIn1.setDate(now.getDate() - 1);
  const checkOut1 = new Date(now);
  checkOut1.setDate(now.getDate() + 2);

  const res1 = await Reservation.create({
    reservationId: 'RES-884210',
    guest: guest1._id,
    room: room102._id,
    roomType: standardType._id,
    checkInDate: checkIn1,
    checkOutDate: checkOut1,
    numberOfGuests: 2,
    numberOfNights: 3,
    roomRate: 180,
    roomCharges: 540,
    services: [
      { service: diningService._id, name: diningService.name, price: 45, quantity: 2, subtotal: 90 },
    ],
    servicesTotal: 90,
    taxAmount: 75.6,
    discountAmount: 0,
    totalAmount: 705.6,
    paymentStatus: 'Paid',
    status: 'Checked-in',
    actualCheckInTime: checkIn1,
    specialRequests: 'High floor, quiet room requested.',
  });

  const checkIn2 = new Date(now);
  checkIn2.setDate(now.getDate() + 1);
  const checkOut2 = new Date(now);
  checkOut2.setDate(now.getDate() + 4);

  await Reservation.create({
    reservationId: 'RES-993104',
    guest: guest2._id,
    room: room301._id,
    roomType: suiteType._id,
    checkInDate: checkIn2,
    checkOutDate: checkOut2,
    numberOfGuests: 2,
    numberOfNights: 3,
    roomRate: 550,
    roomCharges: 1650,
    services: [
      { service: spaService._id, name: spaService.name, price: 140, quantity: 1, subtotal: 140 },
    ],
    servicesTotal: 140,
    taxAmount: 214.8,
    discountAmount: 100,
    totalAmount: 1904.8,
    paymentStatus: 'Pending',
    status: 'Confirmed',
    specialRequests: 'Anniversary celebration setup.',
  });

  // 9. Create Invoice & Payment for res1
  const inv1 = await Invoice.create({
    invoiceNumber: 'INV-102938',
    reservation: res1._id,
    guest: guest1._id,
    room: room102._id,
    issueDate: new Date(),
    checkInDate: checkIn1,
    checkOutDate: checkOut1,
    numberOfNights: 3,
    roomCharges: 540,
    servicesTotal: 90,
    taxAmount: 75.6,
    discountAmount: 0,
    subtotal: 630,
    finalTotal: 705.6,
    paidAmount: 705.6,
    balanceDue: 0,
    paymentStatus: 'Paid',
    lineItems: [
      { description: 'Room Charges (3 nights @ $180)', amount: 540, type: 'room' },
      { description: 'In-Room Gourmet Breakfast x2', amount: 90, type: 'service' },
      { description: 'Tax (12%)', amount: 75.6, type: 'tax' },
    ],
  });

  await Payment.create({
    paymentId: 'PAY-501923',
    reservation: res1._id,
    guest: guest1._id,
    invoice: inv1._id,
    amount: 705.6,
    paymentMethod: 'Card',
    status: 'Paid',
    transactionReference: 'REF-AMEX-98301',
  });

  // 10. Housekeeping Task
  await HousekeepingTask.create({
    room: room101._id,
    assignedStaff: housekeepingUser._id,
    taskType: 'Cleaning',
    priority: 'Medium',
    status: 'Completed',
    completedAt: new Date(),
    notes: 'Routine daily cleaning completed.',
  });

  // 11. Maintenance Request
  await MaintenanceRequest.create({
    room: room103._id,
    reporter: housekeeperUserOrAdminId(housekeepingUser._id),
    issueType: 'Plumbing',
    description: 'Low pressure in bathroom sink faucet.',
    priority: 'High',
    status: 'In Progress',
  });

  // 12. Feedback
  await Feedback.create({
    guest: guest1._id,
    reservation: res1._id,
    overallRating: 5,
    serviceRating: 5,
    cleanlinessRating: 5,
    roomRating: 5,
    staffRating: 5,
    comments: 'An extraordinary stay! The concierge service was flawless and the botanical gardens brought so much peace.',
    isPublic: true,
  });

  // 13. Activity Logs
  await ActivityLog.create({
    user: adminUser._id,
    userName: adminUser.name,
    userRole: adminUser.role,
    action: 'INITIAL_SEED',
    module: 'SYSTEM',
    description: 'Database initialized with demo hotel records and system configuration',
  });

  console.log('Database successfully seeded with realistic LuxuryStay Hospitality data!');
}

function housekeeperUserOrAdminId(id: any) {
  return id;
}
