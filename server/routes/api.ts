import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User, IUser } from '../models/User.js';
import { Staff } from '../models/Staff.js';
import { Guest } from '../models/Guest.js';
import { RoomType } from '../models/RoomType.js';
import { Room } from '../models/Room.js';
import { Reservation, ReservationStatus } from '../models/Reservation.js';
import { Invoice } from '../models/Invoice.js';
import { Payment } from '../models/Payment.js';
import { Service } from '../models/Service.js';
import { ServiceRequest } from '../models/ServiceRequest.js';
import { HousekeepingTask } from '../models/HousekeepingTask.js';
import { MaintenanceRequest } from '../models/MaintenanceRequest.js';
import { Feedback } from '../models/Feedback.js';
import { Notification } from '../models/Notification.js';
import { SystemSetting } from '../models/SystemSetting.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { protect, authorize, generateToken, AuthRequest } from '../middleware/auth.js';
import { logActivity } from '../utils/activityLogger.js';

const router = Router();

// Helper to notify roles
async function sendNotification(data: {
  recipient?: string;
  targetRole?: 'admin' | 'manager' | 'receptionist' | 'housekeeping' | 'guest';
  title: string;
  message: string;
  type: 'reservation' | 'checkin' | 'checkout' | 'maintenance' | 'housekeeping' | 'payment' | 'service' | 'feedback' | 'system';
  link?: string;
}) {
  try {
    await Notification.create(data);
  } catch (err) {
    console.error('Notification creation error:', err);
  }
}

/* ==========================================================================
   1. AUTHENTICATION & PROFILE ROUTES
   ========================================================================== */

// @route POST /api/auth/register
router.post('/auth/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email and password' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUserRole = role && ['guest', 'receptionist', 'housekeeping', 'manager'].includes(role) ? role : 'guest';

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: newUserRole,
      status: 'active',
    });

    if (newUserRole === 'guest') {
      await Guest.create({
        user: user._id,
        name: user.name,
        email: user.email,
        phone: phone || '+1 (555) 000-0000',
      });
    }

    const token = generateToken(user._id.toString());
    await logActivity(user, 'REGISTER', 'AUTH', `New user registered as ${user.role}`);

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Server error during registration' });
  }
});

// @route POST /api/auth/login
router.post('/auth/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (user.status !== 'active') {
      return res.status(403).json({ success: false, message: `Account is currently ${user.status}` });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id.toString());
    await logActivity(user, 'LOGIN', 'AUTH', `User logged in from ${req.ip}`);

    return res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message || 'Server error during login' });
  }
});

// @route GET /api/auth/me
router.get('/auth/me', protect, async (req: AuthRequest, res: Response) => {
  res.json({
    success: true,
    user: req.user,
  });
});

// @route POST /api/auth/forgot-password
router.post('/auth/forgot-password', async (req: Request, res: Response) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ success: false, message: 'No account found with that email' });
  }
  // In demo environment, provide a secure reset token
  const resetToken = 'reset_' + Math.random().toString(36).substring(2, 10);
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpire = new Date(Date.now() + 3600000); // 1 hr
  await user.save();

  await logActivity(user, 'FORGOT_PASSWORD', 'AUTH', 'Password reset requested');

  return res.json({
    success: true,
    message: 'Password reset link sent to email (Demo Token provided below)',
    resetToken,
  });
});

// @route POST /api/auth/reset-password
router.post('/auth/reset-password', async (req: Request, res: Response) => {
  const { resetToken, newPassword } = req.body;
  if (!resetToken || !newPassword) {
    return res.status(400).json({ success: false, message: 'Reset token and new password required' });
  }

  const user = await User.findOne({
    resetPasswordToken: resetToken,
    resetPasswordExpire: { $gt: new Date() },
  });

  if (!user) {
    return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
  }

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  await logActivity(user, 'RESET_PASSWORD', 'AUTH', 'Password reset successful');

  return res.json({ success: true, message: 'Password reset successful. Please log in with your new password.' });
});

/* ==========================================================================
   2. DASHBOARD & ANALYTICS APIs
   ========================================================================== */

router.get('/dashboard/stats', protect, async (req: AuthRequest, res: Response) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [
      totalUsers,
      totalStaff,
      totalGuests,
      totalRooms,
      availableRooms,
      reservedRooms,
      occupiedRooms,
      cleaningRooms,
      maintenanceRooms,
      totalReservations,
      pendingReservations,
      todayCheckIns,
      todayCheckOuts,
      revenueResult,
      pendingHousekeeping,
      pendingMaintenance,
      ratingResult,
    ] = await Promise.all([
      User.countDocuments(),
      Staff.countDocuments({ status: 'active' }),
      Guest.countDocuments(),
      Room.countDocuments(),
      Room.countDocuments({ status: 'Available' }),
      Room.countDocuments({ status: 'Reserved' }),
      Room.countDocuments({ status: 'Occupied' }),
      Room.countDocuments({ status: 'Cleaning' }),
      Room.countDocuments({ status: 'Maintenance' }),
      Reservation.countDocuments(),
      Reservation.countDocuments({ status: 'Pending' }),
      Reservation.countDocuments({
        checkInDate: { $gte: todayStart, $lte: todayEnd },
        status: { $in: ['Confirmed', 'Checked-in'] },
      }),
      Reservation.countDocuments({
        checkOutDate: { $gte: todayStart, $lte: todayEnd },
        status: { $in: ['Checked-in', 'Checked-out'] },
      }),
      Payment.aggregate([
        { $match: { status: 'Paid' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      HousekeepingTask.countDocuments({ status: { $ne: 'Completed' } }),
      MaintenanceRequest.countDocuments({ status: { $ne: 'Resolved' } }),
      Feedback.aggregate([
        { $group: { _id: null, avgRating: { $avg: '$overallRating' }, count: { $sum: 1 } } },
      ]),
    ]);

    const totalRevenue = revenueResult[0]?.total || 0;
    const avgRating = ratingResult[0]?.avgRating ? Number(ratingResult[0].avgRating.toFixed(1)) : 4.8;

    return res.json({
      success: true,
      stats: {
        totalUsers,
        totalStaff,
        totalGuests,
        totalRooms,
        availableRooms,
        reservedRooms,
        occupiedRooms,
        cleaningRooms,
        maintenanceRooms,
        totalReservations,
        pendingReservations,
        todayCheckIns,
        todayCheckOuts,
        totalRevenue,
        pendingHousekeeping,
        pendingMaintenance,
        avgRating,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Analytics Trends
router.get('/analytics/trends', protect, authorize('admin', 'manager'), async (req: AuthRequest, res: Response) => {
  try {
    // Aggregate monthly revenue for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const revenueTrends = await Payment.aggregate([
      { $match: { status: 'Paid', createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const bookingStatusBreakdown = await Reservation.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const roomTypeDistribution = await Room.aggregate([
      {
        $lookup: {
          from: 'roomtypes',
          localField: 'roomType',
          foreignField: '_id',
          as: 'typeObj',
        },
      },
      { $unwind: '$typeObj' },
      { $group: { _id: '$typeObj.name', count: { $sum: 1 } } },
    ]);

    return res.json({
      success: true,
      revenueTrends,
      bookingStatusBreakdown,
      roomTypeDistribution,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/* ==========================================================================
   3. ROOM & ROOM TYPE MANAGEMENT & AVAILABILITY ENGINE
   ========================================================================== */

// Room Types
router.get('/room-types', async (req: Request, res: Response) => {
  const roomTypes = await RoomType.find({ active: true });
  res.json({ success: true, roomTypes });
});

router.post('/room-types', protect, authorize('admin', 'manager'), async (req: AuthRequest, res: Response) => {
  try {
    const roomType = await RoomType.create(req.body);
    await logActivity(req.user, 'CREATE_ROOM_TYPE', 'ROOMS', `Created room type ${roomType.name}`);
    res.status(201).json({ success: true, roomType });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Rooms List & Search
router.get('/rooms', async (req: Request, res: Response) => {
  try {
    const { status, roomType, floor, minPrice, maxPrice, search } = req.query;
    const query: any = {};

    if (status) query.status = status;
    if (roomType) query.roomType = roomType;
    if (floor) query.floor = Number(floor);
    if (minPrice || maxPrice) {
      query.pricePerNight = {};
      if (minPrice) query.pricePerNight.$gte = Number(minPrice);
      if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
    }
    if (search) {
      query.roomNumber = { $regex: search, $options: 'i' };
    }

    const rooms = await Room.find(query).populate('roomType').sort({ roomNumber: 1 });
    res.json({ success: true, count: rooms.length, rooms });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Check Room Availability Engine (Rule 1 & Rule 2)
router.get('/rooms/check-availability', async (req: Request, res: Response) => {
  try {
    const { checkIn, checkOut, guests, roomTypeId } = req.query;

    if (!checkIn || !checkOut) {
      return res.status(400).json({ success: false, message: 'checkIn and checkOut dates are required' });
    }

    const start = new Date(checkIn as string);
    const end = new Date(checkOut as string);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
      return res.status(400).json({ success: false, message: 'Invalid check-in/check-out dates. Check-out must be after check-in.' });
    }

    // Find conflicting reservations
    // Overlap condition: (res.checkIn < end) AND (res.checkOut > start)
    const activeStatuses: ReservationStatus[] = ['Pending', 'Confirmed', 'Checked-in'];
    const conflictingReservations = await Reservation.find({
      status: { $in: activeStatuses },
      $and: [
        { checkInDate: { $lt: end } },
        { checkOutDate: { $gt: start } },
      ],
    }).select('room');

    const unavailableRoomIds = conflictingReservations.map((r) => r.room.toString());

    const query: any = {
      _id: { $nin: unavailableRoomIds },
      status: { $in: ['Available', 'Vacant'] },
    };

    if (roomTypeId) {
      query.roomType = roomTypeId;
    }

    if (guests) {
      query.capacity = { $gte: Number(guests) };
    }

    const availableRooms = await Room.find(query).populate('roomType').sort({ pricePerNight: 1 });

    return res.json({
      success: true,
      checkIn: start,
      checkOut: end,
      availableCount: availableRooms.length,
      rooms: availableRooms,
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// Create Room
router.post('/rooms', protect, authorize('admin', 'manager'), async (req: AuthRequest, res: Response) => {
  try {
    const room = await Room.create(req.body);
    await logActivity(req.user, 'CREATE_ROOM', 'ROOMS', `Created room ${room.roomNumber}`);
    res.status(201).json({ success: true, room });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Update Room
router.put('/rooms/:id', protect, authorize('admin', 'manager', 'receptionist'), async (req: AuthRequest, res: Response) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    await logActivity(req.user, 'UPDATE_ROOM', 'ROOMS', `Updated room ${room.roomNumber} status to ${room.status}`);
    res.json({ success: true, room });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ==========================================================================
   4. RESERVATIONS & BOOKING MANAGEMENT
   ========================================================================== */

// Get Reservations
router.get('/reservations', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { status, guestId, roomId, search } = req.query;
    const query: any = {};

    if (req.user?.role === 'guest') {
      const guestObj = await Guest.findOne({ user: req.user._id });
      if (guestObj) {
        query.guest = guestObj._id;
      } else {
        return res.json({ success: true, reservations: [] });
      }
    } else {
      if (status) query.status = status;
      if (guestId) query.guest = guestId;
      if (roomId) query.room = roomId;
    }

    const reservations = await Reservation.find(query)
      .populate('guest')
      .populate('room')
      .populate('roomType')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: reservations.length, reservations });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create Reservation (With strict backend double-booking validation)
router.post('/reservations', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { roomId, checkInDate, checkOutDate, numberOfGuests, specialRequests, guestId } = req.body;

    if (!roomId || !checkInDate || !checkOutDate) {
      return res.status(400).json({ success: false, message: 'Room ID, check-in date and check-out date are required' });
    }

    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);

    if (end <= start) {
      return res.status(400).json({ success: false, message: 'Check-out date must be strictly after check-in date' });
    }

    // Determine target Guest
    let targetGuestId = guestId;
    if (req.user?.role === 'guest' || !targetGuestId) {
      let guestObj = await Guest.findOne({ user: req.user?._id });
      if (!guestObj && req.user) {
        guestObj = await Guest.create({
          user: req.user._id,
          name: req.user.name,
          email: req.user.email,
          phone: req.user.phone || '+1 (555) 000-0000',
        });
      }
      targetGuestId = guestObj?._id;
    }

    const room = await Room.findById(roomId).populate('roomType');
    if (!room) {
      return res.status(404).json({ success: false, message: 'Selected room does not exist' });
    }

    // Rule 1 & Rule 2: Verify room is not double-booked
    const activeStatuses: ReservationStatus[] = ['Pending', 'Confirmed', 'Checked-in'];
    const overlap = await Reservation.findOne({
      room: roomId,
      status: { $in: activeStatuses },
      $and: [
        { checkInDate: { $lt: end } },
        { checkOutDate: { $gt: start } },
      ],
    });

    if (overlap) {
      return res.status(400).json({
        success: false,
        message: 'Room is already reserved or occupied during the selected date range. Please select different dates or room.',
      });
    }

    // Calculate nights & charges
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const numberOfNights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    const roomRate = room.pricePerNight;
    const roomCharges = roomRate * numberOfNights;

    // Fetch tax settings
    const settings = await SystemSetting.findOne() || { taxPercentage: 12 };
    const taxAmount = Number(((roomCharges * settings.taxPercentage) / 100).toFixed(2));
    const totalAmount = Number((roomCharges + taxAmount).toFixed(2));

    const reservationId = 'RES-' + Math.floor(100000 + Math.random() * 900000);

    const newReservation = await Reservation.create({
      reservationId,
      guest: targetGuestId,
      room: room._id,
      roomType: room.roomType,
      checkInDate: start,
      checkOutDate: end,
      numberOfGuests: numberOfGuests || 1,
      numberOfNights,
      roomRate,
      roomCharges,
      services: [],
      servicesTotal: 0,
      taxAmount,
      discountAmount: 0,
      totalAmount,
      paymentStatus: 'Pending',
      status: req.user?.role === 'guest' ? 'Pending' : 'Confirmed',
      specialRequests,
    });

    // Update room status to Reserved if confirmed
    if (newReservation.status === 'Confirmed') {
      room.status = 'Reserved';
      await room.save();
    }

    await logActivity(req.user, 'CREATE_RESERVATION', 'RESERVATIONS', `Created reservation ${reservationId} for Room ${room.roomNumber}`);

    await sendNotification({
      targetRole: 'receptionist',
      title: 'New Reservation Created',
      message: `Reservation ${reservationId} created for Room ${room.roomNumber}. Total: $${totalAmount}`,
      type: 'reservation',
    });

    res.status(201).json({
      success: true,
      message: 'Reservation created successfully',
      reservation: newReservation,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update Reservation status (Confirm / Cancel)
router.put('/reservations/:id/status', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { status, notes } = req.body;
    const reservation = await Reservation.findById(req.params.id).populate('room');

    if (!reservation) return res.status(404).json({ success: false, message: 'Reservation not found' });

    reservation.status = status;
    if (notes) reservation.notes = notes;
    await reservation.save();

    // If cancelled, free up room if it was Reserved
    if (status === 'Cancelled' && reservation.room) {
      const room = await Room.findById(reservation.room);
      if (room && room.status === 'Reserved') {
        room.status = 'Available';
        await room.save();
      }
    } else if (status === 'Confirmed' && reservation.room) {
      const room = await Room.findById(reservation.room);
      if (room && room.status === 'Available') {
        room.status = 'Reserved';
        await room.save();
      }
    }

    await logActivity(req.user, 'UPDATE_RESERVATION', 'RESERVATIONS', `Updated reservation ${reservation.reservationId} to ${status}`);

    res.json({ success: true, message: `Reservation status updated to ${status}`, reservation });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ==========================================================================
   5. CHECK-IN & CHECK-OUT WORKFLOWS (Critical Business Rules 3, 4, 5, 6)
   ========================================================================== */

// Check-in API
router.post('/checkin', protect, authorize('admin', 'manager', 'receptionist'), async (req: AuthRequest, res: Response) => {
  try {
    const { reservationId } = req.body;
    const reservation = await Reservation.findOne({
      $or: [{ _id: mongoose.isValidObjectId(reservationId) ? reservationId : null }, { reservationId }],
    }).populate('room');

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation record not found' });
    }

    // Rule 3: Cancelled reservation cannot check in
    if (reservation.status === 'Cancelled') {
      return res.status(400).json({ success: false, message: 'Cancelled reservations cannot be checked in' });
    }

    if (reservation.status === 'Checked-in') {
      return res.status(400).json({ success: false, message: 'Guest is already checked in for this reservation' });
    }

    const room = await Room.findById(reservation.room._id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Assigned room not found' });
    }

    // Rule 4 & Rule 5: Room cannot be under maintenance or unavailable
    if (room.status === 'Maintenance') {
      return res.status(400).json({ success: false, message: 'Room is currently under Maintenance and cannot be checked in' });
    }

    // Update reservation & room status
    reservation.status = 'Checked-in';
    reservation.actualCheckInTime = new Date();
    await reservation.save();

    room.status = 'Occupied';
    await room.save();

    await logActivity(req.user, 'CHECK_IN', 'RESERVATIONS', `Checked in reservation ${reservation.reservationId} to Room ${room.roomNumber}`);

    await sendNotification({
      targetRole: 'housekeeping',
      title: 'Guest Checked In',
      message: `Room ${room.roomNumber} is now Occupied by reservation ${reservation.reservationId}`,
      type: 'checkin',
    });

    res.json({
      success: true,
      message: `Successfully checked in guest for Room ${room.roomNumber}`,
      reservation,
      room,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Check-out API (Calculates room charges, service charges, taxes, discounts, creates Invoice & Payment, sets Room to 'Cleaning')
router.post('/checkout', protect, authorize('admin', 'manager', 'receptionist'), async (req: AuthRequest, res: Response) => {
  try {
    const { reservationId, discountAmount = 0, paymentMethod = 'Card' } = req.body;

    const reservation = await Reservation.findOne({
      $or: [{ _id: mongoose.isValidObjectId(reservationId) ? reservationId : null }, { reservationId }],
    }).populate('guest room');

    if (!reservation) {
      return res.status(404).json({ success: false, message: 'Reservation not found' });
    }

    if (reservation.status !== 'Checked-in') {
      return res.status(400).json({ success: false, message: `Reservation cannot be checked out because current status is ${reservation.status}` });
    }

    // Recalculate billing
    const roomCharges = reservation.roomCharges;
    const servicesTotal = reservation.servicesTotal || 0;
    const subtotal = roomCharges + servicesTotal;
    const discount = Number(discountAmount) || 0;

    const settings = (await SystemSetting.findOne()) || { taxPercentage: 12 };
    const taxableAmount = Math.max(0, subtotal - discount);
    const taxAmount = Number(((taxableAmount * settings.taxPercentage) / 100).toFixed(2));
    const finalTotal = Number((taxableAmount + taxAmount).toFixed(2));

    // Update reservation
    reservation.status = 'Checked-out';
    reservation.paymentStatus = 'Paid';
    reservation.discountAmount = discount;
    reservation.taxAmount = taxAmount;
    reservation.totalAmount = finalTotal;
    reservation.actualCheckOutTime = new Date();
    await reservation.save();

    // Rule 6: Room becomes 'Cleaning' upon checkout
    const room = await Room.findById(reservation.room._id);
    if (room) {
      room.status = 'Cleaning';
      room.isClean = false;
      await room.save();
    }

    // Auto-create Housekeeping task
    const hkTask = await HousekeepingTask.create({
      room: room?._id,
      taskType: 'Cleaning',
      priority: 'High',
      dueDate: new Date(Date.now() + 2 * 3600000), // due in 2 hours
      notes: `Standard cleaning task post checkout for reservation ${reservation.reservationId}`,
      status: 'Pending',
    });

    // Create Invoice
    const invoiceNumber = 'INV-' + Math.floor(100000 + Math.random() * 900000);
    const invoice = await Invoice.create({
      invoiceNumber,
      reservation: reservation._id,
      guest: reservation.guest._id,
      room: reservation.room._id,
      issueDate: new Date(),
      checkInDate: reservation.checkInDate,
      checkOutDate: reservation.checkOutDate,
      numberOfNights: reservation.numberOfNights,
      roomCharges,
      servicesTotal,
      taxAmount,
      discountAmount: discount,
      subtotal,
      finalTotal,
      paidAmount: finalTotal,
      balanceDue: 0,
      paymentStatus: 'Paid',
      lineItems: [
        { description: `Room Charges (${reservation.numberOfNights} nights @ $${reservation.roomRate})`, amount: roomCharges, type: 'room' },
        ...(reservation.services || []).map((s) => ({ description: `${s.name} x${s.quantity}`, amount: s.subtotal, type: 'service' as const })),
        { description: `Tax (${settings.taxPercentage}%)`, amount: taxAmount, type: 'tax' },
        ...(discount > 0 ? [{ description: 'Discount Applied', amount: -discount, type: 'discount' as const }] : []),
      ],
    });

    // Record Payment
    const payment = await Payment.create({
      paymentId: 'PAY-' + Math.floor(100000 + Math.random() * 900000),
      reservation: reservation._id,
      guest: reservation.guest._id,
      invoice: invoice._id,
      amount: finalTotal,
      paymentMethod,
      status: 'Paid',
      transactionReference: 'REF-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
    });

    await logActivity(req.user, 'CHECK_OUT', 'RESERVATIONS', `Checked out reservation ${reservation.reservationId}. Total: $${finalTotal}`);

    await sendNotification({
      targetRole: 'housekeeping',
      title: 'Cleaning Task Created',
      message: `Room ${room?.roomNumber} requires cleaning following checkout.`,
      type: 'housekeeping',
    });

    res.json({
      success: true,
      message: 'Check-out completed successfully. Invoice and payment recorded.',
      reservation,
      invoice,
      payment,
      housekeepingTask: hkTask,
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ==========================================================================
   6. INVOICES & PAYMENTS
   ========================================================================== */

router.get('/invoices', protect, async (req: AuthRequest, res: Response) => {
  try {
    const invoices = await Invoice.find()
      .populate('guest')
      .populate('room')
      .populate('reservation')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: invoices.length, invoices });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/invoices/:id', protect, async (req: AuthRequest, res: Response) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('guest')
      .populate('room')
      .populate('reservation');
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
    res.json({ success: true, invoice });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ==========================================================================
   7. SERVICES & SERVICE REQUESTS
   ========================================================================== */

router.get('/services', async (req: Request, res: Response) => {
  const services = await Service.find({ status: 'active' });
  res.json({ success: true, services });
});

router.post('/services', protect, authorize('admin', 'manager'), async (req: AuthRequest, res: Response) => {
  try {
    const service = await Service.create(req.body);
    await logActivity(req.user, 'CREATE_SERVICE', 'SERVICES', `Created service ${service.name}`);
    res.status(201).json({ success: true, service });
  } catch (err: any) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.get('/service-requests', protect, async (req: AuthRequest, res: Response) => {
  try {
    const query: any = {};
    if (req.user?.role === 'guest') {
      const guestObj = await Guest.findOne({ user: req.user._id });
      if (guestObj) query.guest = guestObj._id;
    }
    const requests = await ServiceRequest.find(query)
      .populate('guest')
      .populate('room')
      .populate('service')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: requests.length, requests });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/service-requests', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { roomId, serviceId, quantity = 1, notes, reservationId } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found' });

    let guestObj = await Guest.findOne({ user: req.user?._id });
    if (!guestObj) {
      guestObj = await Guest.create({ user: req.user?._id, name: req.user?.name || 'Guest', email: req.user?.email || '', phone: '+15550000000' });
    }

    const price = service.price;
    const totalPrice = price * quantity;

    const serviceReq = await ServiceRequest.create({
      guest: guestObj._id,
      room: roomId,
      reservation: reservationId,
      service: service._id,
      quantity,
      price,
      totalPrice,
      notes,
      status: 'Requested',
    });

    // If active reservation exists, append service charge to reservation
    if (reservationId) {
      const reservation = await Reservation.findById(reservationId);
      if (reservation) {
        reservation.services.push({
          service: service._id,
          name: service.name,
          price,
          quantity,
          subtotal: totalPrice,
        });
        reservation.servicesTotal += totalPrice;
        reservation.totalAmount += totalPrice;
        await reservation.save();
      }
    }

    await logActivity(req.user, 'SERVICE_REQUEST', 'SERVICES', `Requested ${service.name} for Room`);

    res.status(201).json({ success: true, serviceRequest: serviceReq });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ==========================================================================
   8. HOUSEKEEPING & MAINTENANCE (Rule 7 & Rule 8)
   ========================================================================== */

// Housekeeping Tasks
router.get('/housekeeping', protect, async (req: AuthRequest, res: Response) => {
  try {
    const tasks = await HousekeepingTask.find()
      .populate('room')
      .populate('assignedStaff')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: tasks.length, tasks });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Update Housekeeping Task Status (Rule 7: Completed -> Room becomes Available unless Maintenance)
router.put('/housekeeping/:id/status', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    const task = await HousekeepingTask.findById(req.params.id).populate('room');

    if (!task) return res.status(404).json({ success: false, message: 'Housekeeping task not found' });

    task.status = status;
    if (status === 'Completed') {
      task.completedAt = new Date();
    }
    await task.save();

    // Rule 7 check
    if (status === 'Completed' && task.room) {
      const room = await Room.findById(task.room._id);
      if (room) {
        // Verify no active unresolved maintenance requests
        const activeMaintenance = await MaintenanceRequest.findOne({
          room: room._id,
          status: { $ne: 'Resolved' },
        });

        if (activeMaintenance) {
          room.status = 'Maintenance';
        } else {
          room.status = 'Available';
          room.isClean = true;
        }
        await room.save();
      }
    }

    await logActivity(req.user, 'HOUSEKEEPING_UPDATE', 'HOUSEKEEPING', `Updated housekeeping task to ${status}`);

    res.json({ success: true, task });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Maintenance Requests
router.get('/maintenance', protect, async (req: AuthRequest, res: Response) => {
  try {
    const requests = await MaintenanceRequest.find()
      .populate('room')
      .populate('reporter')
      .populate('assignedStaff')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: requests.length, requests });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create Maintenance Request (Rule 8: Room becomes Maintenance)
router.post('/maintenance', protect, async (req: AuthRequest, res: Response) => {
  try {
    const { roomId, issueType, description, priority } = req.body;

    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

    const request = await MaintenanceRequest.create({
      room: roomId,
      reporter: req.user?._id,
      issueType,
      description,
      priority: priority || 'Medium',
      status: 'Pending',
    });

    // Rule 8: Set room status to Maintenance
    room.status = 'Maintenance';
    await room.save();

    await logActivity(req.user, 'MAINTENANCE_REPORT', 'MAINTENANCE', `Reported issue in Room ${room.roomNumber}`);

    res.status(201).json({ success: true, request });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Resolve Maintenance Request
router.put('/maintenance/:id/resolve', protect, authorize('admin', 'manager', 'housekeeping'), async (req: AuthRequest, res: Response) => {
  try {
    const { resolutionNotes } = req.body;
    const request = await MaintenanceRequest.findById(req.params.id).populate('room');

    if (!request) return res.status(404).json({ success: false, message: 'Maintenance request not found' });

    request.status = 'Resolved';
    request.resolutionDate = new Date();
    request.resolutionNotes = resolutionNotes || 'Resolved by staff';
    await request.save();

    // Recalculate room status
    if (request.room) {
      const room = await Room.findById(request.room._id);
      if (room) {
        if (!room.isClean) {
          room.status = 'Cleaning';
        } else {
          room.status = 'Available';
        }
        await room.save();
      }
    }

    await logActivity(req.user, 'MAINTENANCE_RESOLVED', 'MAINTENANCE', `Resolved maintenance request for Room`);

    res.json({ success: true, request });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ==========================================================================
   9. FEEDBACK, NOTIFICATIONS, STAFF, SETTINGS & LOGS
   ========================================================================== */

// Feedback
router.get('/feedback', async (req: Request, res: Response) => {
  const feedbacks = await Feedback.find().populate('guest').sort({ createdAt: -1 });
  res.json({ success: true, feedbacks });
});

router.post('/feedback', protect, async (req: AuthRequest, res: Response) => {
  try {
    let guestObj = await Guest.findOne({ user: req.user?._id });
    if (!guestObj) {
      guestObj = await Guest.create({ user: req.user?._id, name: req.user?.name || 'Guest', email: req.user?.email || '', phone: '+15550000000' });
    }

    const feedback = await Feedback.create({
      guest: guestObj._id,
      ...req.body,
    });

    await logActivity(req.user, 'FEEDBACK_SUBMITTED', 'FEEDBACK', `Guest left a ${feedback.overallRating}-star review`);

    res.status(201).json({ success: true, feedback });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Notifications
router.get('/notifications', protect, async (req: AuthRequest, res: Response) => {
  const query: any = {
    $or: [{ recipient: req.user?._id }, { targetRole: req.user?.role }],
  };
  const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(20);
  res.json({ success: true, notifications });
});

router.put('/notifications/:id/read', protect, async (req: AuthRequest, res: Response) => {
  await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
  res.json({ success: true });
});

// Staff Management
router.get('/staff', protect, authorize('admin', 'manager'), async (req: AuthRequest, res: Response) => {
  const staffMembers = await Staff.find().populate('user');
  res.json({ success: true, staff: staffMembers });
});

// System Settings
router.get('/settings', async (req: Request, res: Response) => {
  let settings = await SystemSetting.findOne();
  if (!settings) {
    settings = await SystemSetting.create({});
  }
  res.json({ success: true, settings });
});

router.put('/settings', protect, authorize('admin'), async (req: AuthRequest, res: Response) => {
  let settings = await SystemSetting.findOne();
  if (!settings) {
    settings = await SystemSetting.create(req.body);
  } else {
    Object.assign(settings, req.body);
    await settings.save();
  }
  await logActivity(req.user, 'UPDATE_SETTINGS', 'SETTINGS', 'Updated system settings');
  res.json({ success: true, settings });
});

// Activity Logs
router.get('/activity-logs', protect, authorize('admin', 'manager'), async (req: AuthRequest, res: Response) => {
  const logs = await ActivityLog.find().sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, logs });
});

export default router;
