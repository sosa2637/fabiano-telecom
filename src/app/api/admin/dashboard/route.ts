import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminAuth();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    // Queries in parallel
    const [
      todayOrders,
      monthOrders,
      pendingOrdersCount,
      toShipOrdersCount,
      deliveredOrdersCount,
      lowStockProducts,
      recentOrders,
      allOrdersWithCity,
      orderItemsForTop,
    ] = await Promise.all([
      // Today orders
      prisma.order.findMany({
        where: { createdAt: { gte: startOfToday }, status: { not: "CANCELLED" } },
        select: { totalAmount: true },
      }),
      // Month orders
      prisma.order.findMany({
        where: { createdAt: { gte: startOfMonth }, status: { not: "CANCELLED" } },
        select: { totalAmount: true },
      }),
      // Pending count
      prisma.order.count({ where: { status: "PENDING" } }),
      // To ship count
      prisma.order.count({ where: { status: { in: ["CONFIRMED", "PREPARING"] } } }),
      // Delivered count
      prisma.order.count({ where: { status: "DELIVERED" } }),
      // Low stock products
      prisma.product.findMany({
        where: { stock: { lte: 4 }, isActive: true },
        select: { id: true, name: true, sku: true, stock: true, price: true },
        take: 8,
      }),
      // Recent orders
      prisma.order.findMany({
        include: {
          customer: { select: { fullName: true, phone: true, city: true } },
          items: { select: { productName: true, quantity: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      // Orders with city distribution
      prisma.order.findMany({
        where: { status: { not: "CANCELLED" } },
        include: { customer: { select: { city: true } } },
      }),
      // Order items for best-sellers
      prisma.orderItem.findMany({
        select: { productName: true, quantity: true, total: true },
        take: 100,
      }),
    ]);

    const revenueToday = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const revenueMonth = monthOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    // City distribution
    const cityMap: Record<string, { count: number; total: number }> = {};
    for (const ord of allOrdersWithCity) {
      const city = ord.customer?.city || "Autre";
      if (!cityMap[city]) cityMap[city] = { count: 0, total: 0 };
      cityMap[city].count += 1;
      cityMap[city].total += ord.totalAmount;
    }

    const cityStats = Object.entries(cityMap).map(([city, data]) => ({
      city,
      orders: data.count,
      total: data.total,
    })).sort((a, b) => b.total - a.total);

    // Top products
    const productSalesMap: Record<string, { name: string; quantity: number; revenue: number }> = {};
    for (const item of orderItemsForTop) {
      if (!productSalesMap[item.productName]) {
        productSalesMap[item.productName] = { name: item.productName, quantity: 0, revenue: 0 };
      }
      productSalesMap[item.productName].quantity += item.quantity;
      productSalesMap[item.productName].revenue += item.total;
    }

    const topProducts = Object.values(productSalesMap)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    // Notifications
    const unreadNotifications = await prisma.notification.findMany({
      where: { isRead: false },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    return NextResponse.json({
      kpis: {
        ordersTodayCount: todayOrders.length,
        revenueToday,
        revenueMonth,
        pendingOrdersCount,
        toShipOrdersCount,
        deliveredOrdersCount,
        lowStockCount: lowStockProducts.length,
      },
      lowStockProducts,
      recentOrders,
      cityStats,
      topProducts,
      notifications: unreadNotifications,
    });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    console.error("Admin dashboard error:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
