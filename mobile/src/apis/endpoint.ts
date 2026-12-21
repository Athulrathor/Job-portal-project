export const API_ENDPOINTS = {
  HEALTH: {
    CHECK: "/health",
  },

  AUTH: {
    REQUEST_OTP: "/auth/request-otp",
    VERIFY_OTP: "/auth/verify-otp",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
  },

  CANDIDATE: {
    PROFILE: "/candidate/profile",
    PROFILE_PHOTO_CONFIRM: "/candidate/profile/photo/confirm",

    EDUCATION: "/candidate/education",
    EDUCATION_BY_ID: (educationId: string) =>
      `/candidate/education/${educationId}`,

    SKILLS: "/candidate/skills",

    RESUMES: "/candidate/resumes",
    RESUME_DEFAULT: (resumeId: string) =>
      `/candidate/resumes/${resumeId}/default`,
    RESUME_BY_ID: (resumeId: string) => `/candidate/resumes/${resumeId}`,
  },

  COMPANY: {
    BASE: "/company",
    JOIN: "/company/join",
    LOGO_CONFIRM: "/company/logo/confirm",
    MY_COMPANIES: "/company/my-companies",
    VERIFICATION_DOCUMENT_CONFIRM: "/company/verification-document/confirm",
  },

  JOB: {
    BASE: "/job",
    BY_ID: (jobId: string) => `/job/${jobId}`,
    PUBLISH: (jobId: string) => `/job/${jobId}/publish`,
    CLOSE: (jobId: string) => `/job/${jobId}/close`,
    SAVE: (jobId: string) => `/job/${jobId}/save`,
    COMPANY_JOBS: (companyId: string) => `/jobs/company/${companyId}`,
  },

  APPLICATION: {
    BASE: "/application",
    BY_ID: (applicationId: string) => `/application/${applicationId}`,
    HISTORY: (applicationId: string) => `/application/${applicationId}/history`,
    HR_DETAILS: (applicationId: string) => `/application/${applicationId}/hr`,
    HR_HISTORY: (applicationId: string) =>
      `/application/${applicationId}/hr/history`,
    JOB_APPLICANTS: (jobId: string) => `/application/jobs/${jobId}/applicants`,
    STATUS: (applicationId: string) => `/application/${applicationId}/status`,
    WITHDRAW: (applicationId: string) =>
      `/application/${applicationId}/withdraw`,
  },

  REEL: {
    BASE: "/reel",
    BY_ID: (reelId: string) => `/reel/${reelId}`,
    PUBLISH: (reelId: string) => `/reel/${reelId}/publish`,
    HIDE: (reelId: string) => `/reel/${reelId}/hide`,
    UNHIDE: (reelId: string) => `/reel/${reelId}/unhide`,
    VIEW: (reelId: string) => `/reel/${reelId}/view`,
    REEL_LIKE: (reelId: string) => `/reel/${reelId}/like`,

    COMMENTS: (reelId: string) => `/reel/${reelId}/comments`,
    COMMENT_BY_ID: (commentId: string) => `/reel/comments/${commentId}`,
    COMMENT_REPLIES: (commentId: string) =>
      `/reel/comments/${commentId}/replies`,

    COMMENT_LIKE: (commentId: string) => `/reel/${commentId}/like`,

    UPDATE_COMMENT: (commentId: string) => `/reel/comments/${commentId}`,
    DELETE_COMMENT: (commentId: string) => `/reel/comments/${commentId}`,
  },

  INTERVIEW: {
    BASE: "/interview",
    COMPANY: "/interview/company",
    MY: "/interview/my",
    RESCHEDULE: (interviewId: string) => `/interview/${interviewId}/reschedule`,
    CANCEL: (interviewId: string) => `/interview/${interviewId}/cancel`,
    NO_SHOW: (interviewId: string) => `/interview/${interviewId}/no-show`,
  },

  CHAT: {
    BASE: "/chat",
    MESSAGES: (conversationId: string) => `/chat/${conversationId}/messages`,
    MESSAGE_BY_ID: (conversationId: string, messageId: string) =>
      `/chat/${conversationId}/messages/${messageId}`,
    READ: (conversationId: string) => `/chat/${conversationId}/read`,
    UNREAD_COUNT: (conversationId: string) =>
      `/chat/${conversationId}/unread-count`,
  },

  NOTIFICATION: {
    BASE: "/notification",
    UNREAD: "/notification/unread",
    BY_ID: (notificationId: string) => `/notification/${notificationId}`,
    MARK_READ: (notificationId: string) =>
      `/notification/${notificationId}/read`,
    READ_ALL: "/notification/read-all",
    DELETE_READ: "/notification/read",
  },

  STORAGE: {
    SIGNED_UPLOAD: "/storage/signed-upload",
    CONFIRM_UPLOAD: "/storage/confirm-upload",
    DELETE_UPLOAD: "/storage/delete-upload",
  },

  ADMIN: {
    DASHBOARD: "/admin/dashboard",
    USERS: "/admin/users",
    USER_ROLE: (userId: string) => `/admin/users/${userId}/role`,
    USER_SUSPEND: (userId: string) => `/admin/users/${userId}/suspend`,
    USER_RESTORE: (userId: string) => `/admin/users/${userId}/restore`,

    PENDING_COMPANIES: "/admin/companies/pending",
    COMPANY_VERIFICATION_DOCUMENT: (companyId: string) =>
      `/admin/companies/${companyId}/verification-document`,
    COMPANY_VERIFICATION: (companyId: string) =>
      `/admin/companies/${companyId}/verification`,

    REPORTS: "/admin/reports",
    REPORT_STATUS: (reportId: string) => `/admin/reports/${reportId}/status`,
    AUDIT_LOGS: "/admin/audit-logs",
  },
} as const;
