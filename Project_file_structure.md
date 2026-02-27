# File Tree: project_management_frontend

**Generated:** 2/26/2026, 8:12:42 PM
**Root Path:** `d:\VS_Code\Sthitih_Final_React\project_management_frontend`

├── 📁 .github
│   └── 📁 appmod
│       └── 📁 appcat
├── 📁 public
│   ├── ⚙️ manifest.json
│   └── 🖼️ vite.svg
├── 📁 src
│   ├── 📁 Dashboards
│   │   └── 📁 ProjectDashboard
│   │       ├── 📄 projectDashboard.tsx
│   │       └── 📄 types.ts
│   ├── 📁 assets
│   │   ├── 🖼️ react.svg
│   │   └── 🖼️ standing-meerkats.webp
│   ├── 📁 components
│   │   ├── 📁 Calendar
│   │   │   ├── 📄 calendarGrid.tsx
│   │   │   ├── 📄 eventDetails.tsx
│   │   │   ├── 📄 eventModal.tsx
│   │   │   ├── 📄 eventTypes.ts
│   │   │   ├── 📄 index.tsx
│   │   │   └── 📄 types.ts
│   │   ├── 📁 Header
│   │   │   ├── 📄 breadCrumb.tsx
│   │   │   ├── 📄 header.tsx
│   │   │   ├── 📄 index.tsx
│   │   │   ├── 📄 notifications.tsx
│   │   │   ├── 📄 todaysEvents.tsx
│   │   │   └── 📄 types.ts
│   │   ├── 📁 RoutesProtection
│   │   │   ├── 📄 protectedRoute.tsx
│   │   │   └── 📄 publicOnlyRoute.tsx
│   │   ├── 📁 sidebar
│   │   │   └── 📄 sidebar.tsx
│   │   ├── 📄 layout.tsx
│   │   └── 📄 loadingSpinner.tsx
│   ├── 📁 config
│   │   ├── 📄 navigation.ts
│   │   └── 📄 routes.ts
│   ├── 📁 context
│   │   ├── 📄 authContext.tsx
│   │   ├── 📄 authProvider.tsx
│   │   ├── 📄 breadCrumbProvider.tsx
│   │   ├── 📄 breadCrumbt.ts
│   │   └── 📄 types.ts
│   ├── 📁 hooks
│   │   ├── 📄 useAuth.ts
│   │   └── 📄 useBreadCrumb.ts
│   ├── 📁 pages
│   │   ├── 📁 FunctionalMentor
│   │   │   └── 📄 functionalMentorDashboard.tsx
│   │   ├── 📁 Logs
│   │   │   └── 📄 projectLogs.tsx
│   │   ├── 📁 ProjectLeader
│   │   │   ├── 📁 Dashboard
│   │   │   │   ├── 📁 ResourcesTab
│   │   │   │   │   ├── 📁 BudgetPlanner
│   │   │   │   │   │   ├── 📄 budgetMetrics.tsx
│   │   │   │   │   │   ├── 📄 budgetModal.tsx
│   │   │   │   │   │   ├── 📄 budgetPlanner.tsx
│   │   │   │   │   │   ├── 📄 budgetPlansSection.tsx
│   │   │   │   │   │   ├── 📄 expenseDetailModal.tsx
│   │   │   │   │   │   ├── 📄 expenseModal.tsx
│   │   │   │   │   │   ├── 📄 expensesSection.tsx
│   │   │   │   │   │   ├── 📄 index.tsx
│   │   │   │   │   │   └── 📄 types.ts
│   │   │   │   │   ├── 📁 DocumentsVault
│   │   │   │   │   │   └── 📄 documentsVault.tsx
│   │   │   │   │   ├── 📁 FormCreator
│   │   │   │   │   │   └── 📄 formCreator.tsx
│   │   │   │   │   ├── 📄 index.tsx
│   │   │   │   │   └── 📄 resourcesTab.tsx
│   │   │   │   ├── 📁 TasksTab
│   │   │   │   │   ├── 📁 TaskDetailsModal
│   │   │   │   │   │   ├── 📄 attachmentsContent.tsx
│   │   │   │   │   │   ├── 📄 constants.tsx
│   │   │   │   │   │   ├── 📄 helpers.ts
│   │   │   │   │   │   ├── 📄 historyContent.tsx
│   │   │   │   │   │   ├── 📄 index.tsx
│   │   │   │   │   │   ├── 📄 modalHeader.tsx
│   │   │   │   │   │   ├── 📄 overviewContent.tsx
│   │   │   │   │   │   ├── 📄 submissionCard.tsx
│   │   │   │   │   │   ├── 📄 subtasksContent.tsx
│   │   │   │   │   │   ├── 📄 taskDetailsModal.tsx
│   │   │   │   │   │   └── 📄 types.ts
│   │   │   │   │   ├── 📁 TaskViews
│   │   │   │   │   │   ├── 📄 ganttView.tsx
│   │   │   │   │   │   ├── 📄 kanbanView.tsx
│   │   │   │   │   │   ├── 📄 listView.tsx
│   │   │   │   │   │   ├── 📄 statusTabViews.tsx
│   │   │   │   │   │   ├── 📄 taskEditModal.tsx
│   │   │   │   │   │   ├── 📄 taskViewModal.tsx
│   │   │   │   │   │   └── 📄 taskViews.tsx
│   │   │   │   │   ├── 📄 deniedDetailsModal.tsx
│   │   │   │   │   ├── 📄 index.tsx
│   │   │   │   │   ├── 📄 negotiationDetailsModal.tsx
│   │   │   │   │   ├── 📄 taskCompletionTrend.tsx
│   │   │   │   │   ├── 📄 taskCreateModal.tsx
│   │   │   │   │   ├── 📄 taskHeader.tsx
│   │   │   │   │   ├── 📄 taskMetrics.tsx
│   │   │   │   │   └── 📄 types.ts
│   │   │   │   ├── 📁 TeamTab
│   │   │   │   │   ├── 📁 TeamViewTab
│   │   │   │   │   │   ├── 📄 index.tsx
│   │   │   │   │   │   ├── 📄 joinRequestModal.tsx
│   │   │   │   │   │   ├── 📄 joinRequestsSection.tsx
│   │   │   │   │   │   ├── 📄 memberProfileModal.tsx
│   │   │   │   │   │   ├── 📄 teamMemberCard.tsx
│   │   │   │   │   │   ├── 📄 teamMembersGrid.tsx
│   │   │   │   │   │   ├── 📄 teamMembersList.tsx
│   │   │   │   │   │   ├── 📄 teamViewTab.tsx
│   │   │   │   │   │   └── 📄 types.ts
│   │   │   │   │   ├── 📄 index.tsx
│   │   │   │   │   ├── 📄 teamTab.tsx
│   │   │   │   │   └── 📄 types.ts
│   │   │   │   ├── 📄 analyticsTab.tsx
│   │   │   │   ├── 📄 collaborationTab.tsx
│   │   │   │   ├── 📄 index.tsx
│   │   │   │   ├── 📄 overviewTab.tsx
│   │   │   │   └── 📄 types.ts
│   │   │   └── 📁 ProjectCharter
│   │   │       ├── 📁 components
│   │   │       │   ├── 📄 charterContent.tsx
│   │   │       │   ├── 📄 charterHeader.tsx
│   │   │       │   ├── 📄 csfItem.tsx
│   │   │       │   ├── 📄 csfTable.tsx
│   │   │       │   ├── 📄 stakeHolderCard.tsx
│   │   │       │   ├── 📄 statCard.tsx
│   │   │       │   ├── 📄 statusBadge.tsx
│   │   │       │   ├── 📄 timelineSection.tsx
│   │   │       │   ├── 📄 validationPanel.tsx
│   │   │       │   └── 📄 versionList.tsx
│   │   │       ├── 📄 charterEditor.tsx
│   │   │       ├── 📄 index.tsx
│   │   │       ├── 📄 projectCharter.tsx
│   │   │       ├── 📄 projectCharterView.tsx
│   │   │       └── 📄 types.ts
│   │   ├── 📁 ProjectMember
│   │   │   └── 📁 Dashboard
│   │   │       ├── 📁 DocumentsVault
│   │   │       │   ├── 📄 documentActions.tsx
│   │   │       │   ├── 📄 documentFormModal.tsx
│   │   │       │   ├── 📄 documentList.tsx
│   │   │       │   ├── 📄 documentStats.tsx
│   │   │       │   ├── 📄 documentTemplateModal.tsx
│   │   │       │   ├── 📄 documentsVault.tsx
│   │   │       │   ├── 📄 index.tsx
│   │   │       │   ├── 📄 shareDocumentModal.tsx
│   │   │       │   ├── 📄 types.ts
│   │   │       │   └── 📄 uploadModal.tsx
│   │   │       ├── 📄 collaborationTab.tsx
│   │   │       ├── 📄 dashboardTab.tsx
│   │   │       ├── 📄 index.tsx
│   │   │       ├── 📄 projectMemberDashboard.tsx
│   │   │       ├── 📄 tasksTab.tsx
│   │   │       └── 📄 types.ts
│   │   ├── 📁 SprintManager
│   │   │   ├── 📁 hooks
│   │   │   │   ├── 📄 useSprintTasks.ts
│   │   │   │   └── 📄 useSprints.ts
│   │   │   ├── 📁 types
│   │   │   │   └── 📄 sprint.types.ts
│   │   │   ├── 📁 utils
│   │   │   │   ├── 📄 constants.ts
│   │   │   │   └── 📄 sprintHelpers.ts
│   │   │   ├── 📄 createSprintModal.tsx
│   │   │   ├── 📄 index.tsx
│   │   │   ├── 📄 progressBar.tsx
│   │   │   ├── 📄 sprintCard.tsx
│   │   │   ├── 📄 sprintDetails.tsx
│   │   │   ├── 📄 sprintHeader.tsx
│   │   │   ├── 📄 sprintList.tsx
│   │   │   ├── 📄 sprintManager.tsx
│   │   │   ├── 📄 sprintTasks.tsx
│   │   │   ├── 📄 statusBadge.tsx
│   │   │   ├── 🎨 styles.css
│   │   │   ├── 📄 taskCard.tsx
│   │   │   └── 📄 taskPool.tsx
│   │   ├── 📁 TaskDetails
│   │   │   └── 📄 taskDetails.tsx
│   │   ├── 📁 Tasks
│   │   │   ├── 📄 tasks.tsx
│   │   │   └── 📄 types.ts
│   │   └── 📁 User
│   │       ├── 📁 Dashboard
│   │       │   ├── 📄 createProjectModal.tsx
│   │       │   ├── 📄 dashboard.tsx
│   │       │   ├── 📄 emptyState.tsx
│   │       │   ├── 📄 header.tsx
│   │       │   ├── 📄 index.tsx
│   │       │   ├── 📄 invitationSection.tsx
│   │       │   ├── 📄 joinProjectModal.tsx
│   │       │   ├── 📄 kanbanView.tsx
│   │       │   ├── 📄 loadingState.tsx
│   │       │   ├── 📄 projectDetailsModal.tsx
│   │       │   ├── 📄 projectsSection.tsx
│   │       │   ├── 📄 taskStats.tsx
│   │       │   └── 📄 types.ts
│   │       ├── 📁 Help
│   │       │   └── 📄 help.tsx
│   │       ├── 📁 Login
│   │       │   └── 📄 login.tsx
│   │       ├── 📁 MyProjects
│   │       │   └── 📄 myProjects.tsx
│   │       ├── 📁 NotFound
│   │       │   └── 📄 notFound.tsx
│   │       ├── 📁 NotificationsPage
│   │       │   └── 📄 notificationsPage.tsx
│   │       ├── 📁 Profile
│   │       │   ├── 📄 profile.tsx
│   │       │   └── 📄 types.ts
│   │       ├── 📁 Settings
│   │       │   └── 📄 settings.tsx
│   │       └── 📁 Signup
│   │           └── 📄 signup.tsx
│   ├── 📁 services
│   │   ├── 📄 auth.service.ts
│   │   ├── 📄 iam_apiClient.ts
│   │   ├── 📄 pis.service.ts
│   │   ├── 📄 pisclient.ts
│   │   ├── 📄 tms.service.ts
│   │   └── 📄 tmsclient.ts
│   ├── 📁 styles
│   │   └── 🎨 theme.css
│   ├── 📁 types
│   │   ├── 📄 auth.ts
│   │   ├── 📄 index.ts
│   │   └── 📄 theme.ts
│   ├── 📁 utils
│   │   ├── 📄 projecthelpers.ts
│   │   └── 📄 taskstatusmapper.ts
│   ├── 🎨 App.css
│   ├── 📄 App.tsx
│   ├── 🎨 index.css
│   ├── 📄 main.tsx
│   └── 📄 vite-env.d.ts
├── ⚙️ .eslintrc.cjs
├── ⚙️ .gitignore
├── ⚙️ .hintrc
├── ⚙️ .npmrc
├── 📝 Project_file_structure.md
├── 📝 README.md
├── 🌐 index.html
├── ⚙️ package-lock.json
├── ⚙️ package.json
├── 📄 postcss.config.cjs
├── 📄 tailwind.config.cjs
├── ⚙️ tsconfig.app.json
├── ⚙️ tsconfig.json
├── ⚙️ tsconfig.node.json
├── 📄 vite.config.d.ts
└── 📄 vite.config.ts
