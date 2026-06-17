import { Request, Response } from 'express';
import { User } from '../models';

export async function bulkCreateUsers(req: Request, res: Response): Promise<void> {
  const body = req.body;

  let usersToCreate: { name: string }[] = [];

  if (body && typeof body.count === 'number') {
    const count = body.count;
    if (count <= 0) {
      res.status(400).json({ error: 'Count must be a positive integer.' });
      return;
    }
    const lastUser = await User.findOne({
      order: [['id', 'DESC']],
    });
    const startOffset = lastUser ? lastUser.id : 0;

    for (let i = 1; i <= count; i++) {
      usersToCreate.push({ name: `User ${startOffset + i}` });
    }
  } else if (Array.isArray(body)) {
    usersToCreate = body.map((item: any, index: number) => {
      if (typeof item === 'string') {
        return { name: item };
      } else if (item && typeof item.name === 'string') {
        return { name: item.name };
      }
      return { name: `User ${index + 1}` };
    });
  } else {
    res.status(400).json({
      error: 'Invalid request body. Expected { count } or an array of user names/objects.',
    });
    return;
  }

  if (usersToCreate.length === 0) {
    res.status(400).json({ error: 'No users specified to create.' });
    return;
  }

  try {
    const createdUsers = await User.bulkCreate(usersToCreate);
    res.status(201).json({
      message: `Successfully created ${createdUsers.length} users.`,
      users: createdUsers,
    });
  } catch (error: any) {
    console.error('Error creating users in bulk:', error);
    res.status(500).json({ error: 'Failed to create users.', details: error.message });
  }
}

export async function getUsers(req: Request, res: Response): Promise<void> {
  try {
    const users = await User.findAll({
      order: [['id', 'ASC']],
    });
    res.status(200).json(users);
  } catch (error: any) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users.', details: error.message });
  }
}


