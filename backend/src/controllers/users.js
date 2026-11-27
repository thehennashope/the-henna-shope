import User from '../models/User.js';

export async function list(req, res) {
  const users = await User.find({ role: 'user' })
    .select('name email isBlocked isEmailVerified createdAt')
    .sort({ createdAt: -1 });

  res.json({ users });
}

export async function setBlocked(req, res) {
  const user = await User.findOne({ _id: req.params.id, role: 'user' })
    .select('name email isBlocked isEmailVerified createdAt');

  if (!user) {
    return res.status(404).json({ message: 'User not found.' });
  }

  const nextBlocked =
    typeof req.body?.isBlocked === 'boolean'
      ? req.body.isBlocked
      : !user.isBlocked;

  user.isBlocked = nextBlocked;
  await user.save();

  res.json({
    message: nextBlocked
      ? `${user.name} has been blocked.`
      : `${user.name} has been unblocked.`,
    user,
  });
}
