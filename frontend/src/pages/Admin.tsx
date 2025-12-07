import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Users,
  Activity,
  Target,
  TrendingUp,
  Search,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
} from "lucide-react";
import AdminLayout from "@/components/AdminLayout";
import { adminAPI } from "@/services/api";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";

interface Stats {
  totalUsers: number;
  totalRoutines: number;
  totalProgress: number;
  usersWithOnboarding: number;
  activeRoutines: number;
  completionRate: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  onboardingCompleted: boolean;
  isApproved?: boolean;
  approvedAt?: string;
  createdAt: string;
}

interface Routine {
  _id: string;
  title: string;
  description?: string;
  difficulty?: string;
  duration?: number;
  isActive: boolean;
  user: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

const Admin = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [routineSearchQuery, setRoutineSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [routinePage, setRoutinePage] = useState(1);
  const [whitelist, setWhitelist] = useState<any[]>([]);
  const [newDomain, setNewDomain] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [subscriptions, setSubscriptions] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, [page, routinePage]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsData, usersData, routinesData, subscriptionsData] = await Promise.all([
        adminAPI.getStats().catch(err => {
          console.error("Stats error:", err);
          return null;
        }),
        adminAPI.getUsers(page, 20).catch(err => {
          console.error("Users error:", err);
          return { users: [] };
        }),
        adminAPI.getAllRoutines(routinePage, 20).catch(err => {
          console.error("Routines error:", err);
          return { routines: [] };
        }),
        adminAPI.getAllSubscriptions().catch(err => {
          console.error("Subscriptions error:", err);
          return { subscriptions: [] };
        }),
      ]);
      
      if (statsData) {
        setStats(statsData);
      }
      
      // Handle different response structures
      if (usersData) {
        if (Array.isArray(usersData)) {
          setUsers(usersData);
        } else if (usersData.users) {
          setUsers(usersData.users);
        } else {
          setUsers([]);
        }
      }
      
      if (routinesData) {
        if (Array.isArray(routinesData)) {
          setRoutines(routinesData);
        } else if (routinesData.routines) {
          setRoutines(routinesData.routines);
        } else {
          setRoutines([]);
        }
      }

      if (subscriptionsData) {
        if (Array.isArray(subscriptionsData)) {
          setSubscriptions(subscriptionsData);
        } else if (subscriptionsData.subscriptions) {
          setSubscriptions(subscriptionsData.subscriptions);
        } else {
          setSubscriptions([]);
        }
      }
    } catch (error: any) {
      console.error("Admin data loading error:", error);
      toast.error(error.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!userToDelete) return;

    try {
      await adminAPI.deleteUser(userToDelete);
      toast.success("User deleted successfully");
      setUsers(users.filter((u) => u._id !== userToDelete));
      setDeleteDialogOpen(false);
      setUserToDelete(null);
      loadData(); // Reload stats
    } catch (error: any) {
      toast.error("Failed to delete user");
    }
  };

  const handleApprove = async (userId: string, userName: string) => {
    try {
      await adminAPI.approveUser(userId);
      toast.success(`${userName} approved successfully`);
      loadData(); // Reload to show updated status
    } catch (error: any) {
      toast.error(error.message || "Failed to approve user");
    }
  };

  const handleRevokeApproval = async (userId: string, userName: string) => {
    if (!confirm(`Revoke approval for ${userName}? They will lose access to the portal.`)) {
      return;
    }
    
    try {
      await adminAPI.revokeUserApproval(userId);
      toast.success(`Approval revoked for ${userName}`);
      loadData(); // Reload to show updated status
    } catch (error: any) {
      toast.error(error.message || "Failed to revoke approval");
    }
  };

  const handleAddToWhitelist = async () => {
    if (!newDomain.trim()) {
      toast.error("Please enter a domain");
      return;
    }

    try {
      await adminAPI.addToWhitelist({
        domain: newDomain.trim(),
        description: newDescription.trim() || undefined,
      });
      toast.success(`Domain ${newDomain} added to whitelist`);
      setNewDomain("");
      setNewDescription("");
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to add domain");
    }
  };

  const handleRemoveFromWhitelist = async (id: string, domain: string) => {
    if (!confirm(`Remove ${domain} from whitelist?`)) {
      return;
    }

    try {
      await adminAPI.removeFromWhitelist(id);
      toast.success(`Domain ${domain} removed`);
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to remove domain");
    }
  };

  const handleToggleWhitelistStatus = async (id: string, domain: string, currentStatus: boolean) => {
    try {
      await adminAPI.toggleWhitelistStatus(id);
      toast.success(`Domain ${domain} ${currentStatus ? 'deactivated' : 'activated'}`);
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to toggle status");
    }
  };

  const handleApproveSubscription = async (id: string, userName: string) => {
    try {
      await adminAPI.approveSubscription(id);
      toast.success(`Subscription approved for ${userName}`);
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to approve subscription");
    }
  };

  const handleRejectSubscription = async (id: string, userName: string) => {
    if (!confirm(`Reject subscription for ${userName}?`)) return;

    try {
      await adminAPI.rejectSubscription(id);
      toast.success(`Subscription rejected for ${userName}`);
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to reject subscription");
    }
  };

  const handleCancelSubscriptionAdmin = async (id: string, userName: string) => {
    if (!confirm(`Cancel subscription for ${userName}?`)) return;

    try {
      await adminAPI.cancelSubscriptionAdmin(id);
      toast.success(`Subscription cancelled for ${userName}`);
      loadData();
    } catch (error: any) {
      toast.error(error.message || "Failed to cancel subscription");
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredRoutines = routines.filter(
    (r) =>
      r.title.toLowerCase().includes(routineSearchQuery.toLowerCase()) ||
      r.description?.toLowerCase().includes(routineSearchQuery.toLowerCase()) ||
      r.user.name.toLowerCase().includes(routineSearchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <AdminLayout>
        <div className="w-full">
          <div className="flex flex-col items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mb-4"></div>
            <p className="text-slate-600">Loading admin data...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="w-full space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-slate-900">Admin Dashboard</h1>
          {!stats && !loading && (
            <p className="text-sm text-amber-600">Unable to load statistics. Please check your connection.</p>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
            <Card className="p-6 bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Users className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-slate-700">Total Users</h3>
              </div>
              <p className="text-3xl font-bold text-slate-900">{stats?.totalUsers ?? 0}</p>
            </Card>

            <Card className="p-6 bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Target className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-slate-700">Total Routines</h3>
              </div>
              <p className="text-3xl font-bold text-slate-900">{stats?.totalRoutines ?? 0}</p>
            </Card>

            <Card className="p-6 bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-slate-700">Progress Sessions</h3>
              </div>
              <p className="text-3xl font-bold text-slate-900">{stats?.totalProgress ?? 0}</p>
            </Card>

            <Card className="p-6 bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold text-slate-700">Completion Rate</h3>
              </div>
              <p className="text-3xl font-bold text-slate-900">{stats?.completionRate ?? "0"}%</p>
              {stats && (
                <p className="text-sm text-slate-500 mt-1">
                  {stats.usersWithOnboarding} / {stats.totalUsers} users
                </p>
              )}
            </Card>
          </div>

        {/* Tabs for Users and Routines */}
        <Tabs defaultValue="users" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="routines">All Routines</TabsTrigger>
            <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
            <TabsTrigger value="whitelist">Email Whitelist</TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <Card className="p-6 bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Users</h2>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                </div>
              </div>

          {filteredUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-slate-700">Name</TableHead>
                    <TableHead className="text-slate-700">Email</TableHead>
                    <TableHead className="text-slate-700">Role</TableHead>
                    <TableHead className="text-slate-700">Approval Status</TableHead>
                    <TableHead className="text-slate-700">Onboarding</TableHead>
                    <TableHead className="text-slate-700">Joined</TableHead>
                    <TableHead className="text-slate-700">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user._id}>
                      <TableCell className="font-medium text-slate-900">{user.name}</TableCell>
                      <TableCell className="text-slate-600">{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="bg-green-100 text-green-800 border-green-300">
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.role === 'admin' ? (
                          <Badge className="bg-purple-100 text-purple-800 border-purple-300">
                            Auto-Approved
                          </Badge>
                        ) : user.isApproved ? (
                          <Badge className="bg-green-100 text-green-800 border-green-300">
                            ✓ Approved
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
                            ⏳ Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.onboardingCompleted ? 'default' : 'outline'} className={user.onboardingCompleted ? "bg-green-100 text-green-800 border-green-300" : ""}>
                          {user.onboardingCompleted ? 'Completed' : 'Pending'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {format(new Date(user.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {user.role !== 'admin' && (
                            user.isApproved ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRevokeApproval(user._id, user.name)}
                                title="Revoke Approval"
                                className="hover:bg-orange-50"
                              >
                                <XCircle className="h-4 w-4 text-orange-600" />
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleApprove(user._id, user.name)}
                                title="Approve User"
                                className="hover:bg-green-50"
                              >
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              </Button>
                            )
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/users/${user._id}`)}
                            title="View Details"
                            className="hover:bg-slate-100"
                          >
                            <Eye className="h-4 w-4 text-slate-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setUserToDelete(user._id);
                              setDeleteDialogOpen(true);
                            }}
                            className="hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-500 text-lg mb-2">No users found</p>
              {users.length === 0 && !loading && (
                <p className="text-sm text-slate-400">Try refreshing the page or check your connection.</p>
              )}
            </div>
          )}

          <div className="flex justify-between items-center mt-4">
            <p className="text-sm text-muted-foreground">
              Showing {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={filteredUsers.length < 20}
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
          </TabsContent>

          <TabsContent value="routines">
            <Card className="p-6 bg-white border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">All Routines</h2>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search routines..."
                      value={routineSearchQuery}
                      onChange={(e) => setRoutineSearchQuery(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                </div>
              </div>

              {filteredRoutines.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Difficulty</TableHead>
                        <TableHead>Duration</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredRoutines.map((routine) => (
                        <TableRow key={routine._id}>
                          <TableCell className="font-medium">{routine.title}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{routine.user.name}</p>
                              <p className="text-xs text-muted-foreground">{routine.user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            {routine.difficulty && (
                              <Badge variant="outline" className="capitalize">
                                {routine.difficulty}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {routine.duration ? `${routine.duration} min` : "N/A"}
                          </TableCell>
                          <TableCell>
                            <Badge variant={routine.isActive ? "default" : "secondary"}>
                              {routine.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {format(new Date(routine.createdAt), "MMM d, yyyy")}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No routines found</p>
              )}

              <div className="flex justify-between items-center mt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {filteredRoutines.length} routine{filteredRoutines.length !== 1 ? 's' : ''}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRoutinePage(Math.max(1, routinePage - 1))}
                    disabled={routinePage === 1}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRoutinePage(routinePage + 1)}
                    disabled={filteredRoutines.length < 20}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="subscriptions">
            <Card className="p-6 bg-white border border-slate-200 shadow-sm">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Subscription Management</h2>
                <p className="text-slate-600">Review and approve user subscription requests</p>
              </div>

              {/* Subscription Status Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-700">Active Premium</p>
                      <p className="text-3xl font-bold text-purple-900">
                        {subscriptions.filter(s => s.status === 'active' && s.plan === 'premium').length}
                      </p>
                    </div>
                    <CheckCircle className="h-10 w-10 text-purple-600 opacity-50" />
                  </div>
                </Card>

                <Card className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-orange-700">Pending Approval</p>
                      <p className="text-3xl font-bold text-orange-900">
                        {subscriptions.filter(s => s.status === 'pending' || s.paymentStatus === 'pending').length}
                      </p>
                    </div>
                    <Activity className="h-10 w-10 text-orange-600 opacity-50" />
                  </div>
                </Card>

                <Card className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Free Users</p>
                      <p className="text-3xl font-bold text-gray-900">
                        {subscriptions.filter(s => s.plan === 'free' && s.status === 'active').length}
                      </p>
                    </div>
                    <Users className="h-10 w-10 text-gray-600 opacity-50" />
                  </div>
                </Card>

                <Card className="p-4 bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-700">Cancelled</p>
                      <p className="text-3xl font-bold text-red-900">
                        {subscriptions.filter(s => s.status === 'cancelled').length}
                      </p>
                    </div>
                    <XCircle className="h-10 w-10 text-red-600 opacity-50" />
                  </div>
                </Card>
              </div>

              {subscriptions.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Payment Method</TableHead>
                      <TableHead>Transaction ID</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscriptions.map((sub: any) => (
                      <TableRow key={sub._id} className={
                        sub.status === 'active' && sub.plan === 'premium' ? 'bg-purple-50/50' :
                        sub.status === 'pending' || sub.paymentStatus === 'pending' ? 'bg-orange-50/50' :
                        ''
                      }>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {sub.status === 'active' && sub.plan === 'premium' && (
                              <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" title="Premium Active" />
                            )}
                            {(sub.status === 'pending' || sub.paymentStatus === 'pending') && (
                              <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" title="Pending Approval" />
                            )}
                            <div>
                              {sub.user?.name || 'Unknown'}
                              <br />
                              <span className="text-xs text-slate-500">{sub.user?.email}</span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            sub.plan === 'premium' && sub.status === 'active' 
                              ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white' 
                              : sub.plan === 'premium' 
                              ? 'bg-purple-100 text-purple-800' 
                              : 'bg-gray-100 text-gray-800'
                          }>
                            {sub.plan}
                          </Badge>
                        </TableCell>
                        <TableCell>₹{sub.amount || 0}</TableCell>
                        <TableCell className="text-slate-600">{sub.paymentMethod || '-'}</TableCell>
                        <TableCell className="text-xs text-slate-500">{sub.transactionId || '-'}</TableCell>
                        <TableCell>
                          <Badge className={
                            sub.status === 'active' ? 'bg-green-100 text-green-800' :
                            sub.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {sub.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={
                            sub.paymentStatus === 'completed' ? 'bg-green-50 text-green-700' :
                            sub.paymentStatus === 'pending' ? 'bg-orange-50 text-orange-700' :
                            'bg-red-50 text-red-700'
                          }>
                            {sub.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {format(new Date(sub.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {sub.paymentStatus === 'pending' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleApproveSubscription(sub._id, sub.user?.name)}
                                className="hover:bg-green-50"
                                title="Approve Payment & Activate"
                              >
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              </Button>
                            )}
                            {sub.status === 'pending' && sub.paymentStatus !== 'pending' && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleApproveSubscription(sub._id, sub.user?.name)}
                                  className="hover:bg-green-50"
                                  title="Approve"
                                >
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRejectSubscription(sub._id, sub.user?.name)}
                                  className="hover:bg-red-50"
                                  title="Reject"
                                >
                                  <XCircle className="h-4 w-4 text-red-600" />
                                </Button>
                              </>
                            )}
                            {sub.status === 'active' && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleCancelSubscriptionAdmin(sub._id, sub.user?.name)}
                                className="hover:bg-red-50"
                                title="Cancel"
                              >
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-500 text-lg mb-2">No subscription requests</p>
                  <p className="text-sm text-slate-400">Subscription requests will appear here for approval</p>
                </div>
              )}
            </Card>
          </TabsContent>

          <TabsContent value="whitelist">
            <Card className="p-6 bg-white border border-slate-200 shadow-sm">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Email Domain Whitelist</h2>
                <p className="text-slate-600">Users with these email domains will be auto-approved upon registration</p>
              </div>

              {/* Add Domain Form */}
              <Card className="p-4 bg-slate-50 mb-6">
                <h3 className="font-semibold mb-3">Add New Domain</h3>
                <div className="grid md:grid-cols-3 gap-3">
                  <Input
                    placeholder="example.com"
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value)}
                  />
                  <Input
                    placeholder="Description (optional)"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                  />
                  <Button onClick={handleAddToWhitelist} className="bg-green-600 hover:bg-green-700">
                    Add Domain
                  </Button>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Example: company.com, university.edu
                </p>
              </Card>

              {/* Whitelist Table */}
              {whitelist.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Domain</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Added By</TableHead>
                      <TableHead>Date Added</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {whitelist.map((entry: any) => (
                      <TableRow key={entry._id}>
                        <TableCell className="font-medium">{entry.domain}</TableCell>
                        <TableCell className="text-slate-600">{entry.description || '-'}</TableCell>
                        <TableCell>
                          <Badge className={entry.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                            {entry.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {entry.addedBy?.name || 'Unknown'}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {format(new Date(entry.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleWhitelistStatus(entry._id, entry.domain, entry.isActive)}
                              className={entry.isActive ? "hover:bg-orange-50" : "hover:bg-green-50"}
                            >
                              {entry.isActive ? (
                                <XCircle className="h-4 w-4 text-orange-600" />
                              ) : (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveFromWhitelist(entry._id, entry.domain)}
                              className="hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-500 text-lg mb-2">No whitelisted domains</p>
                  <p className="text-sm text-slate-400">Add domains above to auto-approve users with those email addresses</p>
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this user? This will permanently delete their account,
              profile, routines, and progress. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive">
              Delete User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default Admin;

