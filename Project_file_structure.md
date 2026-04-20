# File Tree: project_management_frontend

**Generated:** 4/20/2026, 4:38:36 PM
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
│   │   │   ├── 📄 mentorSidebar.tsx
│   │   │   └── 📄 sidebar.tsx
│   │   ├── 📄 layout.tsx
│   │   ├── 📄 loadingSpinner.tsx
│   │   └── 📄 mentorLayout.tsx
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
│   │   ├── 📄 useBreadCrumb.ts
│   │   └── 📄 useProjectData.ts
│   ├── 📁 pages
│   │   ├── 📁 FormBuilder
│   │   │   ├── 📄 constants.tsx
│   │   │   ├── 📄 formBuilder.tsx
│   │   │   ├── 📄 formEditor.tsx
│   │   │   ├── 📄 index.tsx
│   │   │   ├── 📄 projectTaggingModal.tsx
│   │   │   ├── 📄 shareFormPage.tsx
│   │   │   └── 📄 types.ts
│   │   ├── 📁 FunctionalMentor
│   │   │   ├── 📁 Advisory
│   │   │   │   ├── 📄 designReview.tsx
│   │   │   │   ├── 📄 directives.tsx
│   │   │   │   └── 📄 mentorAdvisory.tsx
│   │   │   ├── 📁 Dashboard
│   │   │   │   ├── 📁 Analytics
│   │   │   │   │   └── 📄 mentorAnalytics.tsx
│   │   │   │   ├── 📁 Communication
│   │   │   │   │   └── 📄 MessagingSystem.tsx
│   │   │   │   ├── 📁 Governance
│   │   │   │   │   └── 📄 mentorGovernance.tsx
│   │   │   │   ├── 📁 InvitationFlow
│   │   │   │   │   └── 📄 VacancyInvitationModal.tsx
│   │   │   │   ├── 📁 Notifications
│   │   │   │   │   └── 📄 mentorNotifications.tsx
│   │   │   │   ├── 📁 OnboardingFlow
│   │   │   │   │   ├── 📄 NICTagging.tsx
│   │   │   │   │   └── 📄 ProfileCompletion.tsx
│   │   │   │   ├── 📁 Settings
│   │   │   │   │   └── 📄 mentorSettings.tsx
│   │   │   │   ├── 📄 communicationTab.tsx
│   │   │   │   ├── 📄 governanceTab.tsx
│   │   │   │   ├── 📄 index.tsx
│   │   │   │   ├── 📄 overviewTab.tsx
│   │   │   │   └── 📄 profileTab.tsx
│   │   │   ├── 📁 Login
│   │   │   │   └── 📄 mentorLogin.tsx
│   │   │   ├── 📁 Profile
│   │   │   │   └── 📄 mentorProfilePage.tsx
│   │   │   ├── 📄 functionalMentorDashboard.tsx
│   │   │   ├── 📄 index.tsx
│   │   │   └── 📄 types.ts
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
│   │   │   │   │   ├── 📁 FormsTab
│   │   │   │   │   │   └── 📄 formsTab.tsx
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
│   │   │   │   │   ├── 📁 tsFiles
│   │   │   │   │   │   ├── 📄 constants.ts
│   │   │   │   │   │   ├── 📄 types.ts
│   │   │   │   │   │   └── 📄 utils.ts
│   │   │   │   │   ├── 📄 breadCrumbNavigaton.tsx
│   │   │   │   │   ├── 📄 index.tsx
│   │   │   │   │   ├── 📄 inviteModal.tsx
│   │   │   │   │   ├── 📄 joinRequestModal.tsx
│   │   │   │   │   ├── 📄 joinRequestsSection.tsx
│   │   │   │   │   ├── 📄 listView.tsx
│   │   │   │   │   ├── 📄 memberPerformanceDashboard.tsx
│   │   │   │   │   ├── 📄 treeDepartmentMembersView.tsx
│   │   │   │   │   ├── 📄 treeDepartmentsView.tsx
│   │   │   │   │   ├── 📄 treeMemberDashboardView.tsx
│   │   │   │   │   └── 📄 viewToggles.tsx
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
│   │       │   ├── 📁 CreateProjectModal
│   │       │   │   ├── 📄 createProjectModal.tsx
│   │       │   │   ├── 📄 index.tsx
│   │       │   │   ├── 📄 industrySelector.tsx
│   │       │   │   └── 📄 projectPhaseCard.tsx
│   │       │   ├── 📁 JoinProjectModal
│   │       │   │   ├── 📄 emptyState.tsx
│   │       │   │   ├── 📄 index.tsx
│   │       │   │   ├── 📄 joinProjectModal.tsx
│   │       │   │   ├── 📄 projectDetails.tsx
│   │       │   │   ├── 📄 searchSection.tsx
│   │       │   │   └── 📄 types.ts
│   │       │   ├── 📁 KanbanView
│   │       │   │   ├── 📄 colours.ts
│   │       │   │   ├── 📄 emptyColumn.tsx
│   │       │   │   ├── 📄 index.tsx
│   │       │   │   ├── 📄 kanbanView.tsx
│   │       │   │   ├── 📄 taskCard.tsx
│   │       │   │   └── 📄 types.ts
│   │       │   ├── 📄 emptyState.tsx
│   │       │   ├── 📄 index.tsx
│   │       │   ├── 📄 invitationSection.tsx
│   │       │   ├── 📄 loadingState.tsx
│   │       │   ├── 📄 projectDetailsModal.tsx
│   │       │   ├── 📄 projectsSection.tsx
│   │       │   ├── 📄 successNotification.tsx
│   │       │   ├── 📄 taskStats.tsx
│   │       │   └── 📄 types.ts
│   │       ├── 📁 Help
│   │       │   └── 📄 help.tsx
│   │       ├── 📁 Login
│   │       │   └── 📄 login.tsx
│   │       ├── 📁 MyProjects
│   │       │   ├── 📁 constants
│   │       │   │   └── 📄 colours.ts
│   │       │   ├── 📁 utils
│   │       │   │   ├── 📄 categoryHelpers.ts
│   │       │   │   └── 📄 memberHelpers.ts
│   │       │   ├── 📄 emptyState.tsx
│   │       │   ├── 📄 index.tsx
│   │       │   ├── 📄 myProjects.tsx
│   │       │   ├── 📄 projectCard.tsx
│   │       │   ├── 📄 projectHeader.tsx
│   │       │   └── 📄 types.ts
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
│   │   ├── 📄 sthitih-theme.ts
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
├── 📝 architecture_blueprint.md
├── 🌐 index.html
├── ⚙️ package-lock.json
├── ⚙️ package.json
├── 📄 postcss.config.cjs
├── 📄 tailwind.config.cjs
├── ⚙️ tsconfig.app.json
├── ⚙️ tsconfig.json
├── ⚙️ tsconfig.node.json
├── 📄 vite.config.d.ts
├── 📄 vite.config.js
└── 📄 vite.config.ts
