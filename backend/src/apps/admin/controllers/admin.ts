import { Response } from 'express';
import { AuthenticatedRequest } from '../../../utils/auth.middleware.js';
import { adminService } from '../services/admin.service.js';
import { complaintsService } from '../../complaints/services/complaints.service.js';
import { hashData } from '../../../utils/hash.util.js';

export const createDepartment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ status: 'fail', message: 'Name, email, and password are required' });

    const passwordHash = await hashData(password);
    const dept = await adminService.createDepartment(name, email, passwordHash);
    res.status(201).json({ status: 'success', message: 'Department created', data: { department: dept } });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Failed to create department' });
  }
};

export const getDepartments = async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const depts = await adminService.getDepartments();
    res.status(200).json({ status: 'success', message: 'Departments retrieved', data: { departments: depts } });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Failed to fetch departments' });
  }
};

export const getUsers = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const query = (req.query.query as string) || '';
    const userList = await adminService.searchUsers(query);
    res.status(200).json({ status: 'success', message: 'Users retrieved', data: { users: userList } });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Failed to fetch users' });
  }
};

export const updateLimits = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const targetId = parseInt(req.params.id as string, 10);
    if (isNaN(targetId)) return res.status(400).json({ status: 'fail', message: 'Invalid user ID' });

    const { uploadLimit, searchLimit } = req.body;
    const updated = await adminService.updateUserLimits(targetId, uploadLimit, searchLimit);
    res.status(200).json({ status: 'success', message: 'User limits updated', data: { user: updated } });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Limit update failed' });
  }
};

export const updateRole = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const targetId = parseInt(req.params.id as string, 10);
    if (isNaN(targetId)) return res.status(400).json({ status: 'fail', message: 'Invalid user ID' });

    const { role, department } = req.body;
    const updated = await adminService.updateUserRole(targetId, role, department);
    res.status(200).json({ status: 'success', message: 'User role updated', data: updated });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Role update failed' });
  }
};

export const getAnalytics = async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const analytics = await adminService.getAnalytics();
    res.status(200).json({ status: 'success', message: 'Analytics retrieved', data: analytics });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Analytics failed' });
  }
};

export const officerAssistant = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) return res.status(400).json({ status: 'fail', message: 'Message is required' });

    const result = await adminService.officerAssistant(message.trim());
    res.status(200).json({ status: 'success', message: 'Assistant responded', data: result });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Assistant failed' });
  }
};

// Admin: Get all complaints (no filter)
export const getAllComplaints = async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const complaints = await complaintsService.getComplaints(0, 'ADMIN');
    res.status(200).json({ status: 'success', message: 'All complaints retrieved', data: { complaints } });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Failed to fetch complaints' });
  }
};

// Admin: Reopen a resolved/closed complaint
export const reopenComplaint = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const complaintId = parseInt(req.params.id as string, 10);
    if (isNaN(complaintId)) return res.status(400).json({ status: 'fail', message: 'Invalid complaint ID' });

    const updated = await complaintsService.adminReopenComplaint(complaintId);
    res.status(200).json({ status: 'success', message: 'Complaint reopened', data: { complaint: updated } });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Failed to reopen complaint' });
  }
};

// Admin: Close a complaint
export const closeComplaint = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const complaintId = parseInt(req.params.id as string, 10);
    if (isNaN(complaintId)) return res.status(400).json({ status: 'fail', message: 'Invalid complaint ID' });

    const updated = await complaintsService.adminCloseComplaint(complaintId);
    res.status(200).json({ status: 'success', message: 'Complaint closed', data: { complaint: updated } });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Failed to close complaint' });
  }
};

// Admin: Resolve a pending complaint
export const resolveComplaint = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const complaintId = parseInt(req.params.id as string, 10);
    if (isNaN(complaintId)) return res.status(400).json({ status: 'fail', message: 'Invalid complaint ID' });

    const updated = await complaintsService.adminResolveComplaint(complaintId);
    res.status(200).json({ status: 'success', message: 'Complaint resolved', data: { complaint: updated } });
  } catch (error: any) {
    res.status(400).json({ status: 'fail', message: error.message || 'Failed to resolve complaint' });
  }
};
