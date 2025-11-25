import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { DatabaseService } from '../services/database.js';

const router = express.Router();
const db = new DatabaseService();

// GET /api/team/my-team - Get current user's team
router.get('/my-team', authMiddleware, async (req, res) => {
  try {
    const team = await db.getUserTeam(req.user.id);
    res.json(team);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch team information' });
  }
});

// POST /api/team/create - Create new team
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Team name is required' });
    }
    
    const team = await db.createTeam({
      name,
      description,
      owner_id: req.user.id
    });
    
    // Add creator as admin
    await db.addTeamMember(team.id, req.user.id, 'admin');
    
    res.json({ 
      message: 'Team created successfully', 
      team_id: team.id 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create team' });
  }
});

// POST /api/team/invite - Invite user to team
router.post('/invite', authMiddleware, async (req, res) => {
  try {
    const { team_id, email, role = 'member' } = req.body;
    
    // Check if user is team admin
    const membership = await db.getTeamMembership(team_id, req.user.id);
    if (!membership || !['admin', 'owner'].includes(membership.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    const invitation = await db.createTeamInvitation({
      team_id,
      email,
      role,
      invited_by: req.user.id
    });
    
    res.json({ 
      message: 'Invitation sent successfully', 
      invitation_id: invitation.id 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send invitation' });
  }
});

// GET /api/team/invitations - Get pending invitations
router.get('/invitations', authMiddleware, async (req, res) => {
  try {
    const invitations = await db.getUserInvitations(req.user.id);
    res.json(invitations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invitations' });
  }
});

// POST /api/team/invitations/:id/accept - Accept invitation
router.post('/invitations/:id/accept', authMiddleware, async (req, res) => {
  try {
    await db.acceptTeamInvitation(req.params.id, req.user.id);
    res.json({ message: 'Invitation accepted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to accept invitation' });
  }
});

// POST /api/team/invitations/:id/decline - Decline invitation
router.post('/invitations/:id/decline', authMiddleware, async (req, res) => {
  try {
    await db.declineTeamInvitation(req.params.id, req.user.id);
    res.json({ message: 'Invitation declined successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to decline invitation' });
  }
});

// GET /api/team/:id/members - Get team members
router.get('/:id/members', authMiddleware, async (req, res) => {
  try {
    // Check if user is team member
    const membership = await db.getTeamMembership(req.params.id, req.user.id);
    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const members = await db.getTeamMembers(req.params.id);
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch team members' });
  }
});

// PUT /api/team/:id/members/:member_id - Update member role
router.put('/:id/members/:member_id', authMiddleware, async (req, res) => {
  try {
    const { role } = req.body;
    
    // Check if user is team admin
    const membership = await db.getTeamMembership(req.params.id, req.user.id);
    if (!membership || !['admin', 'owner'].includes(membership.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    await db.updateTeamMemberRole(req.params.id, req.params.member_id, role);
    res.json({ message: 'Member role updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update member role' });
  }
});

// DELETE /api/team/:id/members/:member_id - Remove member
router.delete('/:id/members/:member_id', authMiddleware, async (req, res) => {
  try {
    // Check if user is team admin or removing themselves
    const membership = await db.getTeamMembership(req.params.id, req.user.id);
    const isSelfRemoval = req.user.id == req.params.member_id;
    
    if (!isSelfRemoval && (!membership || !['admin', 'owner'].includes(membership.role))) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    await db.removeTeamMember(req.params.id, req.params.member_id);
    res.json({ message: 'Member removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove member' });
  }
});

// GET /api/team/:id/projects - Get team projects
router.get('/:id/projects', authMiddleware, async (req, res) => {
  try {
    // Check if user is team member
    const membership = await db.getTeamMembership(req.params.id, req.user.id);
    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const projects = await db.getTeamProjects(req.params.id);
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch team projects' });
  }
});

// POST /api/team/:id/projects - Create team project
router.post('/:id/projects', authMiddleware, async (req, res) => {
  try {
    // Check if user has write access
    const membership = await db.getTeamMembership(req.params.id, req.user.id);
    if (!membership || !['admin', 'owner'].includes(membership.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    const { name, description } = req.body;
    
    const project = await db.createTeamProject({
      team_id: req.params.id,
      name,
      description,
      created_by: req.user.id
    });
    
    res.json({ 
      message: 'Team project created successfully', 
      project_id: project.id 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create team project' });
  }
});

// GET /api/team/:id/activity - Get team activity
router.get('/:id/activity', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    // Check if user is team member
    const membership = await db.getTeamMembership(req.params.id, req.user.id);
    if (!membership) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const activity = await db.getTeamActivity(req.params.id, {
      page: parseInt(page),
      limit: parseInt(limit)
    });
    
    res.json(activity);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch team activity' });
  }
});

// GET /api/team/roles - Get available roles
router.get('/roles', authMiddleware, async (req, res) => {
  try {
    const roles = [
      { 
        id: 'owner', 
        name: 'Owner', 
        description: 'Full team control',
        permissions: ['all']
      },
      { 
        id: 'admin', 
        name: 'Admin', 
        description: 'Manage team members and settings',
        permissions: ['manage_members', 'manage_projects', 'view_all']
      },
      { 
        id: 'member', 
        name: 'Member', 
        description: 'Standard team access',
        permissions: ['view_team', 'create_projects']
      },
      { 
        id: 'viewer', 
        name: 'Viewer', 
        description: 'Read-only access',
        permissions: ['view_team', 'view_projects']
      }
    ];
    
    res.json({ roles });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch roles' });
  }
});

export default router;