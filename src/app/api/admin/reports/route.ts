import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdminAuth();

    const orders = await prisma.order.findMany({
      where: { status: { not: "CANCELLED" } },
      include: {
        customer: true,
        items: { include: { product: { include: { category: true } } } },
        payments: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // 1. By Payment Method
    const byPaymentMethod: Record<string, { count: number; total: number }> = {};
    for (const o of orders) {
      const pm = o.paymentMethod || "Autre";
      if (!byPaymentMethod[pm]) byPaymentMethod[pm] = { count: 0, total: 0 };
      byPaymentMethod[pm].count += 1;
      byPaymentMethod[pm].total += o.totalAmount;
    }

    // 2. By City
    const byCity: Record<string, { count: number; total: number }> = {};
    for (const o of orders) {
      const city = o.customer?.city || "Non spécifiée";
      if (!byCity[city]) byCity[city] = { count: 0, total: 0 };
      byCity[city].count += 1;
      byCity[city].total += o.totalAmount;
    }

    // 3. By Category
    const byCategory: Record<string, { count: number; total: number }> = {};
    for (const o of orders) {
      for (const item of o.items) {
        const catName = item.product?.category?.name || "Général";
        if (!byCategory[catName]) byCategory[catName] = { count: 0, total: 0 };
        byCategory[catName].count += item.quantity;
        byCategory[catName].total += item.total;
      }
    }

    // 4. Top Customers
    const customers = await prisma.customer.findMany({
      select: {
        id: true,
        fullName: true,
        phone: true,
        city: true,
        totalOrders: true,
        totalSpent: true,
      },
      orderBy: { totalSpent: "desc" },
      take: 10,
    });

    // Summary KPIs
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrdersCount = orders.length;
    const avgBasket = totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0;

    return NextResponse.json({
      summary: {
        totalRevenue,
        totalOrdersCount,
        avgBasket,
      },
      byPaymentMethod: Object.entries(byPaymentMethod).map(([method, data]) => ({
        method,
        orders: data.count,
        total: data.total,
      })),
      byCity: Object.entries(byCity).map(([city, data]) => ({
        city,
        orders: data.count,
        total: data.total,
      })),
      byCategory: Object.entries(byCategory).map(([category, data]) => ({
        category,
        quantity: data.count,
        total: data.total,
      })),
      topCustomers: customers,
    });
  } catch (error: any) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    return NextResponse.json({ error: "Erreur génération rapports" }, { status: 500 });
  }
}
