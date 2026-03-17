let appMode = process.env.REACT_APP_ENV;
let ASSET_URL = "https://b2btobacco.s3.amazonaws.com/";
let URL;

console.log("appMode", appMode);

// 3.20.147.34

if (appMode === "development") {
  // URL = "https://api.mylifesaver.in/api/";
  // URL = "http://localhost:8024/api/";
} else {
  // URL = "https://api.mylifesaver.in/api/";
  URL = "http://localhost:8024/api/";
}

let apiPath = {
  baseURL: URL,
  assetURL: ASSET_URL,
  dashboard: "admin/dashboard",
  graph: "admin/dashboard/user-graph-data",
  agreementGraph: "admin/dashboard/agreement-graph-data",

  // Auth API
  logout: "admin/auth/logout",
  login: "admin/auth/login",
  googleLogin: "admin/auth/google-login",
  register: "admin/auth/register",

  profile: "admin/auth/get-profile",
  updateProfile: "admin/auth/update-profile",
  changePassword: "admin/auth/change-password",

  forgotPassword: "admin/auth/forgot-password",
  verifyOTP: "admin/auth/verify-otp",
  resetPassword: "admin/auth/reset-password",
  report: "admin/report/list",

  // User Management
  userList: "admin/auth/user-list",
  addUser: "admin/auth/add-user",
  updateUser: "admin/auth/update-user",
  updateUserStatus: "admin/auth/update-user-status",

  // Admin list (for Reporter dropdown in Sub Admin)
  adminList: "admin/auth/user-list",
  // Sub-Admin Management (users created by logged-in admin)
  subAdminList: "admin/sub-admin/list",
  addSubAdmin: "admin/sub-admin/add",
  updateSubAdmin: "admin/sub-admin/update",
  updateSubAdminStatus: "admin/sub-admin/update-status",

  // User Management (users created by logged-in admin, same as sub-admin flow)
  userManagementList: "admin/user-management/list",
  userManagementExport: "admin/user-management/export",
  addUserManagement: "admin/user-management/add",
  updateUserManagement: "admin/user-management/update",
  updateUserManagementStatus: "admin/user-management/update-status",
  deleteUserManagement: "admin/user-management/delete",
  getUserLocation: "admin/user-management/location",
  attendanceRegisterExport: "admin/user-management/attendance-register/export",
  emailDataCountExport: "admin/user-management/email-data-count/export",

  common: {
    countries: "",
    users: "/users",
    countries: "common/",
    cities: "",
    appSetting: "/app-setting",
  },

};

export default apiPath;
