import express from 'express';
import { Account } from '../models/Account.js';
import { Transaction } from '../models/Transaction.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .populate('fromAccount')
      .populate('toAccount')
      .populate('performedBy', 'name email role');
    res.json(transactions);
  } catch (error) {
    console.error('List transactions error', error);
    res.status(500).json({ message: 'Failed to fetch transactions' });
  }
});

router.get('/my', protect, authorizeRoles('customer'), async (req, res) => {
  try {
    const accounts = await Account.find({ user: req.user._id });
    const accountIds = accounts.map((a) => a._id);

    const transactions = await Transaction.find({
      $or: [{ fromAccount: { $in: accountIds } }, { toAccount: { $in: accountIds } }],
    })
      .populate('fromAccount')
      .populate('toAccount');

    res.json(transactions);
  } catch (error) {
    console.error('My transactions error', error);
    res.status(500).json({ message: 'Failed to fetch your transactions' });
  }
});

router.post('/deposit', protect, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    const { accountId, amount } = req.body;
    if (!accountId || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid accountId and amount are required' });
    }

    const account = await Account.findById(accountId);
    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    account.balance += amount;
    await account.save();

    const tx = await Transaction.create({
      type: 'deposit',
      toAccount: account._id,
      amount,
      performedBy: req.user._id,
    });

    res.status(201).json({ account, transaction: tx });
  } catch (error) {
    console.error('Deposit error', error);
    res.status(500).json({ message: 'Failed to deposit' });
  }
});

router.post('/withdraw', protect, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    const { accountId, amount } = req.body;
    if (!accountId || !amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid accountId and amount are required' });
    }

    const account = await Account.findById(accountId);
    if (!account) {
      return res.status(404).json({ message: 'Account not found' });
    }

    if (account.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    account.balance -= amount;
    await account.save();

    const tx = await Transaction.create({
      type: 'withdraw',
      fromAccount: account._id,
      amount,
      performedBy: req.user._id,
    });

    res.status(201).json({ account, transaction: tx });
  } catch (error) {
    console.error('Withdraw error', error);
    res.status(500).json({ message: 'Failed to withdraw' });
  }
});

router.post('/transfer', protect, authorizeRoles('admin', 'staff'), async (req, res) => {
  try {
    const { fromAccountId, toAccountId, amount } = req.body;
    if (!fromAccountId || !toAccountId || !amount || amount <= 0) {
      return res
        .status(400)
        .json({ message: 'fromAccountId, toAccountId and positive amount are required' });
    }

    if (fromAccountId === toAccountId) {
      return res.status(400).json({ message: 'Cannot transfer to same account' });
    }

    const from = await Account.findById(fromAccountId);
    const to = await Account.findById(toAccountId);

    if (!from || !to) {
      return res.status(404).json({ message: 'One or both accounts not found' });
    }

    if (from.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance in source account' });
    }

    from.balance -= amount;
    to.balance += amount;

    await from.save();
    await to.save();

    const tx = await Transaction.create({
      type: 'transfer',
      fromAccount: from._id,
      toAccount: to._id,
      amount,
      performedBy: req.user._id,
    });

    res.status(201).json({ fromAccount: from, toAccount: to, transaction: tx });
  } catch (error) {
    console.error('Transfer error', error);
    res.status(500).json({ message: 'Failed to transfer' });
  }
});

export default router;
