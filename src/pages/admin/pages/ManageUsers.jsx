import { useEffect, useState } from "react";
import { getAllUsers, deleteUser, updateUserRole, toggleBanUser } from "../../../services/admin.api";
import { useSelector } from "react-redux";
import { Trash2, Shield, ShieldOff, Ban, Unlock, MoreVertical } from "lucide-react";
import ConfirmModal from "../../../components/shared/ConfirmModal";

export default function ManageUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [actionLoading, setActionLoading] = useState(null); // userId that's being acted upon
    const [showActions, setShowActions] = useState(null); // userId for which actions menu is shown
    // confirm holds { type: "delete" | "makeAdmin" | "makeStudent" | "ban", userId, userName, isBanned }
    const [confirm, setConfirm] = useState(null);

    const { user } = useSelector((state) => state.auth);
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        // Get current user info
        const loadCurrentUser = async () => {
            try {
                const { getMe } = await import("../../../services/auth.api");
                const res = await getMe();
                setCurrentUser(res.data);
            } catch (err) {
                console.error("Failed to load current user:", err);
            }
        };
        loadCurrentUser();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await getAllUsers();
            setUsers(res.data?.items ?? res.data ?? []);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Close dropdown when clicking outside
    useEffect(() => {
        if (!showActions) return;

        const handleClickOutside = (event) => {
            const target = event.target;
            const dropdown = target.closest('.dropdown');
            const menu = target.closest('.dropdown-content');
            
            if (!dropdown && !menu) {
                setShowActions(null);
            }
        };

        // Use a small delay to allow button clicks to register
        const timeoutId = setTimeout(() => {
            document.addEventListener('click', handleClickOutside);
        }, 100);

        return () => {
            clearTimeout(timeoutId);
            document.removeEventListener('click', handleClickOutside);
        };
    }, [showActions]);

    const handleDelete = async (userId, userName) => {
        try {
            setActionLoading(userId);
            setError(null);
            await deleteUser(userId);
            setSuccess(`User "${userName}" deleted successfully`);
            await fetchUsers();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete user");
        } finally {
            setActionLoading(null);
            setShowActions(null);
        }
    };

    const handleMakeAdmin = async (userId, userName) => {
        try {
            setActionLoading(userId);
            setError(null);
            await updateUserRole(userId, "admin");
            setSuccess(`"${userName}" is now an admin`);
            await fetchUsers();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update user role");
        } finally {
            setActionLoading(null);
            setShowActions(null);
        }
    };

    const handleMakeStudent = async (userId, userName) => {
        try {
            setActionLoading(userId);
            setError(null);
            await updateUserRole(userId, "student");
            setSuccess(`"${userName}" is now a student`);
            await fetchUsers();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update user role");
        } finally {
            setActionLoading(null);
            setShowActions(null);
        }
    };

    const handleBan = async (userId, userName, isBanned) => {
        const action = isBanned ? "unban" : "ban";
        try {
            setActionLoading(userId);
            setError(null);
            await toggleBanUser(userId);
            setSuccess(`User "${userName}" ${action === "ban" ? "banned" : "unbanned"} successfully`);
            await fetchUsers();
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            setError(err.response?.data?.message || `Failed to ${action} user`);
        } finally {
            setActionLoading(null);
            setShowActions(null);
        }
    };

    const runConfirmedAction = async () => {
        if (!confirm) return;
        const { type, userId, userName, isBanned } = confirm;
        setConfirm(null);
        if (type === "delete") await handleDelete(userId, userName);
        else if (type === "makeAdmin") await handleMakeAdmin(userId, userName);
        else if (type === "makeStudent") await handleMakeStudent(userId, userName);
        else if (type === "ban") await handleBan(userId, userName, isBanned);
    };

    const confirmTitle = confirm
        ? confirm.type === "delete"
            ? "Delete user?"
            : confirm.type === "makeAdmin"
              ? "Make admin?"
              : confirm.type === "makeStudent"
                ? "Remove admin?"
                : confirm.isBanned
                  ? "Unban user?"
                  : "Ban user?"
        : "";

    const confirmMessage = confirm
        ? confirm.type === "delete"
            ? `Are you sure you want to delete user "${confirm.userName}"? This action cannot be undone.`
            : confirm.type === "makeAdmin"
              ? `Make "${confirm.userName}" an admin? They will be able to manage courses, users and everything in the admin dashboard.`
              : confirm.type === "makeStudent"
                ? `Remove admin privileges from "${confirm.userName}"? They will go back to a normal student account.`
                : confirm.isBanned
                  ? `Unban user "${confirm.userName}"? They will be able to log in again.`
                  : `Ban user "${confirm.userName}"? They will not be able to log in until unbanned.`
        : "";

    const confirmLabel = confirm
        ? confirm.type === "delete"
            ? "Delete"
            : confirm.type === "makeAdmin"
              ? "Make Admin"
              : confirm.type === "makeStudent"
                ? "Remove Admin"
                : confirm.isBanned
                  ? "Unban"
                  : "Ban"
        : "Confirm";

    const isCurrentUser = (userId) => {
        const currentUserId = currentUser?._id || currentUser?.id || user?._id || user?.id;
        return currentUserId === userId;
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    return (
        <div className="space-y-4 sm:space-y-6">
            <h1 className="page-heading">Manage Users</h1>

            {success && (
                <div className="alert alert-success shadow-lg">
                    <span>{success}</span>
                </div>
            )}

            {error && (
                <div className="alert alert-error shadow-lg">
                    <span>{error}</span>
                </div>
            )}

            {users.length === 0 ? (
                <div className="alert alert-info">
                    <span>No users found</span>
                </div>
            ) : (
                <>
                <div className="card bg-base-100 border-2 border-base-300 shadow-lg hidden md:block">
                    <div className="card-body p-0">
                        <div className="overflow-x-auto">
                            <table className="table w-full">
                                <thead className="bg-base-200">
                                    <tr>
                                        <th className="font-bold">Name</th>
                                        <th className="font-bold">Email</th>
                                        <th className="font-bold">Role</th>
                                        <th className="font-bold">Status</th>
                                        <th className="font-bold">Joined</th>
                                        <th className="font-bold text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map((userItem) => {
                                        const isSelf = isCurrentUser(userItem._id);
                                        const isLoading = actionLoading === userItem._id;
                                        const showMenu = showActions === userItem._id;

                                        return (
                                            <tr
                                                key={userItem._id}
                                                className={`hover:bg-base-200/50 transition-colors ${
                                                    userItem.isBanned ? "opacity-60" : ""
                                                }`}
                                            >
                                                <td className="font-semibold">{userItem.name}</td>
                                                <td className="text-base-content whitespace-nowrap">{userItem.email}</td>
                                                <td>
                                                    <span
                                                        className={`badge badge-lg font-semibold ${
                                                            userItem.role === "admin"
                                                                ? "badge-secondary"
                                                                : "badge-primary"
                                                        }`}
                                                    >
                                                        {userItem.role?.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td>
                                                    {userItem.isBanned ? (
                                                        <span className="badge badge-warning badge-lg font-semibold">
                                                            <Ban className="w-3 h-3 mr-1" />
                                                            BANNED
                                                        </span>
                                                    ) : (
                                                        <span className="badge badge-success badge-lg font-semibold">
                                                            <Unlock className="w-3 h-3 mr-1" />
                                                            ACTIVE
                                                        </span>
                                                    )}
                                                </td>
                                                <td>{new Date(userItem.createdAt).toLocaleDateString()}</td>
                                                <td>
                                                    <div className="flex justify-center">
                                                        <div className={`dropdown dropdown-end ${showMenu ? "dropdown-open" : ""}`}>
                                                            <button
                                                                type="button"
                                                                tabIndex={0}
                                                                className="btn btn-sm btn-ghost"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    e.preventDefault();
                                                                    setShowActions(showMenu ? null : userItem._id);
                                                                }}
                                                                disabled={isLoading}
                                                            >
                                                                {isLoading ? (
                                                                    <span className="loading loading-spinner loading-xs"></span>
                                                                ) : (
                                                                    <MoreVertical className="w-4 h-4" />
                                                                )}
                                                            </button>
                                                            <ul
                                                                tabIndex={0}
                                                                className="dropdown-content menu bg-base-100 rounded-box z-[100] w-52 p-2 shadow-xl border-2 border-base-300"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                }}
                                                            >
                                                                    {/* Make Admin/Student */}
                                                                    {userItem.role === "admin" ? (
                                                                        <li>
                                                                            <button
                                                                                type="button"
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    setConfirm({ type: "makeStudent", userId: userItem._id, userName: userItem.name }); setShowActions(null);
                                                                                }}
                                                                                disabled={isSelf || isLoading}
                                                                                className={isSelf ? "opacity-50 cursor-not-allowed" : ""}
                                                                                title={isSelf ? "Cannot change your own role" : ""}
                                                                            >
                                                                                <ShieldOff className="w-4 h-4" />
                                                                                Make Student
                                                                            </button>
                                                                        </li>
                                                                    ) : (
                                                                        <li>
                                                                            <button
                                                                                type="button"
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation();
                                                                                    setConfirm({ type: "makeAdmin", userId: userItem._id, userName: userItem.name }); setShowActions(null);
                                                                                }}
                                                                                disabled={isSelf || isLoading}
                                                                                className={isSelf ? "opacity-50 cursor-not-allowed" : ""}
                                                                                title={isSelf ? "Cannot change your own role" : ""}
                                                                            >
                                                                                <Shield className="w-4 h-4" />
                                                                                Make Admin
                                                                            </button>
                                                                        </li>
                                                                    )}

                                                                    {/* Ban/Unban */}
                                                                    <li>
                                                                        <button
                                                                            type="button"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                setConfirm({ type: "ban", userId: userItem._id, userName: userItem.name, isBanned: userItem.isBanned }); setShowActions(null);
                                                                            }}
                                                                            disabled={isSelf || isLoading}
                                                                            className={isSelf ? "opacity-50 cursor-not-allowed" : ""}
                                                                            title={isSelf ? "Cannot ban yourself" : ""}
                                                                        >
                                                                            {userItem.isBanned ? (
                                                                                <>
                                                                                    <Unlock className="w-4 h-4" />
                                                                                    Unban User
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <Ban className="w-4 h-4" />
                                                                                    Ban User
                                                                                </>
                                                                            )}
                                                                        </button>
                                                                    </li>

                                                                    <div className="divider my-1"></div>

                                                                    {/* Delete */}
                                                                    <li>
                                                                        <button
                                                                            type="button"
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                setConfirm({ type: "delete", userId: userItem._id, userName: userItem.name }); setShowActions(null);
                                                                            }}
                                                                            disabled={isSelf || isLoading}
                                                                            className={`text-error ${isSelf ? "opacity-50 cursor-not-allowed" : ""}`}
                                                                            title={isSelf ? "Cannot delete yourself" : ""}
                                                                        >
                                                                            <Trash2 className="w-4 h-4" />
                                                                            Delete User
                                                                        </button>
                                                                    </li>
                                                                </ul>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Mobile card view */}
                <div className="md:hidden space-y-3">
                    {users.map((userItem) => {
                        const isSelf = isCurrentUser(userItem._id);
                        const isLoading = actionLoading === userItem._id;
                        return (
                            <div
                                key={userItem._id}
                                className={`card bg-base-100 border-2 border-base-300 shadow ${userItem.isBanned ? "opacity-60" : ""}`}
                            >
                                <div className="card-body p-4 space-y-2">
                                    <div className="flex justify-between items-start gap-2">
                                        <div>
                                            <p className="font-semibold break-words">{userItem.name}</p>
                                            <p className="text-sm text-base-content break-all">{userItem.email}</p>
                                        </div>
                                        <span className={`badge font-semibold ${userItem.role === "admin" ? "badge-secondary" : "badge-primary"}`}>
                                            {userItem.role?.toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-base-content/70">
                                        <span>{userItem.isBanned ? "BANNED" : "ACTIVE"}</span>
                                        <span>•</span>
                                        <span>Joined {new Date(userItem.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        <button
                                            type="button"
                                            className="btn btn-xs btn-outline"
                                            disabled={isSelf || isLoading}
                                            onClick={() => setConfirm(userItem.role === "admin" ? { type: "makeStudent", userId: userItem._id, userName: userItem.name } : { type: "makeAdmin", userId: userItem._id, userName: userItem.name })}
                                        >
                                            {userItem.role === "admin" ? "Make Student" : "Make Admin"}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-xs btn-outline"
                                            disabled={isSelf || isLoading}
                                            onClick={() => setConfirm({ type: "ban", userId: userItem._id, userName: userItem.name, isBanned: userItem.isBanned })}
                                        >
                                            {userItem.isBanned ? "Unban User" : "Ban User"}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-xs btn-error"
                                            disabled={isSelf || isLoading}
                                            onClick={() => setConfirm({ type: "delete", userId: userItem._id, userName: userItem.name })}
                                        >
                                            Delete User
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                </>
            )}
            <ConfirmModal
                open={confirm !== null}
                title={confirmTitle}
                message={confirmMessage}
                confirmLabel={confirmLabel}
                danger={confirm?.type === "delete" || confirm?.type === "ban"}
                loading={actionLoading !== null}
                onCancel={() => setConfirm(null)}
                onConfirm={runConfirmedAction}
            />
        </div>
    );
}
