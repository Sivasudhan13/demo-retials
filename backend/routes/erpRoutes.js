const express = require('express');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');
const PurchaseOrder = require('../models/PurchaseOrder');
const { protect, requirePermission } = require('../middleware/auth');

const router = express.Router();

// GET /api/erp/overview
router.get('/overview', protect, requirePermission('erp'), async (req, res) => {
  try {
    const [products, suppliers, purchaseOrders] = await Promise.all([
      Product.find().populate('category', 'name').sort({ stock: 1 }),
      Supplier.find().sort({ createdAt: -1 }),
      PurchaseOrder.find().populate('supplier', 'name cluster').sort({ createdAt: -1 }),
    ]);

    const totalStockUnits = products.reduce((sum, p) => sum + (p.stock || 0), 0);
    const totalInventoryValue = products.reduce((sum, p) => sum + (p.price || 0) * (p.stock || 0), 0);
    const lowStockCount = products.filter((p) => (p.stock || 0) <= 2).length;
    const openPOs = purchaseOrders.filter((po) => po.status === 'Ordered').length;

    res.json({
      kpis: {
        totalSKUs: products.length,
        totalStockUnits,
        totalInventoryValue,
        lowStockCount,
        totalSuppliers: suppliers.length,
        openPOs,
      },
      products,
      suppliers,
      purchaseOrders,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/erp/suppliers
router.post('/suppliers', protect, requirePermission('erp'), async (req, res) => {
  try {
    const sup = await Supplier.create(req.body);
    res.status(201).json(sup);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/erp/suppliers/:id
router.delete('/suppliers/:id', protect, requirePermission('erp'), async (req, res) => {
  await Supplier.findByIdAndDelete(req.params.id);
  res.json({ message: 'Supplier deleted' });
});

// POST /api/erp/purchase-orders
router.post('/purchase-orders', protect, requirePermission('erp'), async (req, res) => {
  try {
    const qty = Number(req.body.quantity) || 1;
    const unitCost = Number(req.body.unitCost) || 0;
    const po = await PurchaseOrder.create({
      ...req.body,
      poNumber: `PO-${Date.now().toString().slice(-6)}`,
      quantity: qty,
      unitCost,
      totalCost: qty * unitCost,
    });
    res.status(201).json(po);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/erp/purchase-orders/:id
router.put('/purchase-orders/:id', protect, requirePermission('erp'), async (req, res) => {
  const updated = await PurchaseOrder.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  res.json(updated);
});

// PUT /api/erp/stock/:productId (Quick restock adjustment)
router.put('/stock/:productId', protect, requirePermission('erp'), async (req, res) => {
  const prod = await Product.findByIdAndUpdate(
    req.params.productId,
    { stock: Math.max(0, Number(req.body.stock) || 0) },
    { new: true }
  );
  res.json(prod);
});

module.exports = router;
