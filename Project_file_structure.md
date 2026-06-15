# File Tree: task_management_frontend

**Generated:** 6/11/2026, 8:32:37 PM
**Root Path:** `d:\VS_Code\Sthitih_Final_React\task_management_frontend`

├── 📁 public
│ ├── ⚙️ manifest.json
│ └── 🖼️ vite.svg
├── 📁 src
│ ├── 📁 Dashboards
│ │ └── 📁 ProjectDashboard
│ │ ├── 📄 projectDashboard.tsx
│ │ └── 📄 types.ts
│ ├── 📁 assets
│ │ ├── 🖼️ react.svg
│ │ └── 🖼️ standing-meerkats.webp
│ ├── 📁 components
│ │ ├── 📁 Calendar
│ │ │ ├── 📄 calendarGrid.tsx
│ │ │ ├── 📄 eventDetails.tsx
│ │ │ ├── 📄 eventModal.tsx
│ │ │ ├── 📄 eventTypes.ts
│ │ │ ├── 📄 index.tsx
│ │ │ └── 📄 types.ts
│ │ ├── 📁 Header
│ │ │ ├── 📄 breadCrumb.tsx
│ │ │ ├── 📄 header.tsx
│ │ │ ├── 📄 index.tsx
│ │ │ ├── 📄 mentorAdvisorHeader.tsx
│ │ │ ├── 📄 notifications.tsx
│ │ │ ├── 📄 todaysEvents.tsx
│ │ │ └── 📄 types.ts
│ │ ├── 📁 MentorAdvisorProfile
│ │ │ ├── 📄 mentorAdvisorProfile.tsx
│ │ │ └── 📄 mentorAdvisorProfileCompletion.tsx
│ │ ├── 📁 RoutesProtection
│ │ │ ├── 📄 protectedRoute.tsx
│ │ │ └── 📄 publicOnlyRoute.tsx
│ │ ├── 📁 sidebar
│ │ │ ├── 📄 mentorAdvisorSidebar.tsx
│ │ │ ├── 📄 mentorSidebar.tsx
│ │ │ └── 📄 sidebar.tsx
│ │ ├── 📄 acceptInvite.tsx
│ │ ├── 📄 layout.tsx
│ │ ├── 📄 loadingSpinner.tsx
│ │ └── 📄 mentorAdvisorLayout.tsx
│ ├── 📁 config
│ │ ├── 📄 navigation.ts
│ │ └── 📄 routes.ts
│ ├── 📁 context
│ │ ├── 📄 authContext.tsx
│ │ ├── 📄 authProvider.tsx
│ │ ├── 📄 breadCrumbProvider.tsx
│ │ ├── 📄 breadCrumbt.ts
│ │ └── 📄 types.ts
│ ├── 📁 hooks
│ │ ├── 📄 useAuth.ts
│ │ ├── 📄 useBreadCrumb.ts
│ │ └── 📄 useProjectData.ts
│ ├── 📁 pages
│ │ ├── 📁 Advisor
│ │ │ ├── 📁 Dashboard
│ │ │ │ └── 📄 index.tsx
│ │ │ ├── 📁 Profile
│ │ │ │ └── 📄 advisorProfilePage.tsx
│ │ │ ├── 📄 designReview.tsx
│ │ │ ├── 📄 directives.tsx
│ │ │ └── 📄 mentorAdvisory.tsx
│ │ ├── 📁 FormBuilder
│ │ │ ├── 📁 components
│ │ │ │ ├── 📄 emptyState.tsx
│ │ │ │ ├── 📄 loadingSpinner.tsx
│ │ │ │ └── 📄 modal.tsx
│ │ │ ├── 📁 pages
│ │ │ │ ├── 📁 analytics
│ │ │ │ │ └── 📄 formAnalyticsPage.tsx
│ │ │ │ ├── 📁 builder
│ │ │ │ │ ├── 📄 fieldPalette.tsx
│ │ │ │ │ ├── 📄 formBuilderPage.tsx
│ │ │ │ │ └── 📄 sortableField.tsx
│ │ │ │ ├── 📁 dashboard
│ │ │ │ │ └── 📄 dashboardPage.tsx
│ │ │ │ ├── 📁 public-form
│ │ │ │ │ ├── 📄 dynamicField.tsx
│ │ │ │ │ └── 📄 publicFormPage.tsx
│ │ │ │ ├── 📁 responses
│ │ │ │ │ └── 📄 responsesPage.tsx
│ │ │ │ └── 📁 settings
│ │ │ │ └── 📄 formSettingsPage.tsx
│ │ │ └── 📁 types
│ │ │ └── 📄 form.types.ts
│ │ ├── 📁 FunctionalMentor
│ │ │ ├── 📁 Dashboard
│ │ │ │ ├── 📁 Analytics
│ │ │ │ │ └── 📄 mentorAnalytics.tsx
│ │ │ │ ├── 📁 Communication
│ │ │ │ │ └── 📄 MessagingSystem.tsx
│ │ │ │ ├── 📁 Governance
│ │ │ │ │ └── 📄 mentorGovernance.tsx
│ │ │ │ ├── 📁 InvitationFlow
│ │ │ │ │ └── 📄 VacancyInvitationModal.tsx
│ │ │ │ ├── 📁 Notifications
│ │ │ │ │ └── 📄 mentorNotifications.tsx
│ │ │ │ ├── 📁 OnboardingFlow
│ │ │ │ │ ├── 📄 NICTagging.tsx
│ │ │ │ │ └── 📄 ProfileCompletion.tsx
│ │ │ │ ├── 📁 Settings
│ │ │ │ │ └── 📄 mentorSettings.tsx
│ │ │ │ ├── 📄 communicationTab.tsx
│ │ │ │ ├── 📄 governanceTab.tsx
│ │ │ │ ├── 📄 index.tsx
│ │ │ │ ├── 📄 overviewTab.tsx
│ │ │ │ └── 📄 profileTab.tsx
│ │ │ ├── 📁 Profile
│ │ │ │ └── 📄 mentorProfilePage.tsx
│ │ │ ├── 📁 ProfileIncomplete
│ │ │ ├── 📄 functionalMentorDashboard.tsx
│ │ │ ├── 📄 index.tsx
│ │ │ └── 📄 types.ts
│ │ ├── 📁 IndustryMentor
│ │ │ ├── 📁 Dashboard
│ │ │ │ └── 📄 index.tsx
│ │ │ └── 📁 Profile
│ │ │ └── 📄 industryMentorProfilePage.tsx
│ │ ├── 📁 Logs
│ │ │ └── 📄 projectLogs.tsx
│ │ ├── 📁 ProjectLeader
│ │ │ ├── 📁 Dashboard
│ │ │ │ ├── 📁 ResourcesTab
│ │ │ │ │ ├── 📁 BudgetPlanner
│ │ │ │ │ │ ├── 📄 budgetMetrics.tsx
│ │ │ │ │ │ ├── 📄 budgetModal.tsx
│ │ │ │ │ │ ├── 📄 budgetPlanner.tsx
│ │ │ │ │ │ ├── 📄 budgetPlansSection.tsx
│ │ │ │ │ │ ├── 📄 expenseDetailModal.tsx
│ │ │ │ │ │ ├── 📄 expenseModal.tsx
│ │ │ │ │ │ ├── 📄 expensesSection.tsx
│ │ │ │ │ │ ├── 📄 index.tsx
│ │ │ │ │ │ └── 📄 types.ts
│ │ │ │ │ ├── 📁 DocumentsVault
│ │ │ │ │ │ └── 📄 documentsVault.tsx
│ │ │ │ │ ├── 📁 FormsTab
│ │ │ │ │ │ └── 📄 formsTab.tsx
│ │ │ │ │ └── 📄 index.tsx
│ │ │ │ ├── 📁 TasksTab
│ │ │ │ │ ├── 📁 TaskDetailsModal
│ │ │ │ │ │ ├── 📄 constants.tsx
│ │ │ │ │ │ ├── 📄 helpers.ts
│ │ │ │ │ │ ├── 📄 historyContent.tsx
│ │ │ │ │ │ ├── 📄 index.tsx
│ │ │ │ │ │ ├── 📄 modalHeader.tsx
│ │ │ │ │ │ ├── 📄 overviewContent.tsx
│ │ │ │ │ │ ├── 📄 submissionCard.tsx
│ │ │ │ │ │ ├── 📄 taskDetailsModal.tsx
│ │ │ │ │ │ └── 📄 types.ts
│ │ │ │ │ ├── 📁 TaskViews
│ │ │ │ │ │ ├── 📄 kanbanView.tsx
│ │ │ │ │ │ ├── 📄 statusTabViews.tsx
│ │ │ │ │ │ ├── 📄 taskEditModal.tsx
│ │ │ │ │ │ ├── 📄 taskViewModal.tsx
│ │ │ │ │ │ └── 📄 taskViews.tsx
│ │ │ │ │ ├── 📄 blockerDetailsModal.tsx
│ │ │ │ │ ├── 📄 deniedDetailsModal.tsx
│ │ │ │ │ ├── 📄 index.tsx
│ │ │ │ │ ├── 📄 negotiationDetailsModal.tsx
│ │ │ │ │ ├── 📄 taskCompletionTrend.tsx
│ │ │ │ │ ├── 📄 taskCreateModal.tsx
│ │ │ │ │ ├── 📄 taskHeader.tsx
│ │ │ │ │ ├── 📄 taskMetrics.tsx
│ │ │ │ │ └── 📄 types.ts
│ │ │ │ ├── 📁 TeamTab
│ │ │ │ │ ├── 📁 tsFiles
│ │ │ │ │ │ ├── 📄 constants.ts
│ │ │ │ │ │ ├── 📄 types.ts
│ │ │ │ │ │ └── 📄 utils.ts
│ │ │ │ │ ├── 📄 breadCrumbNavigaton.tsx
│ │ │ │ │ ├── 📄 index.tsx
│ │ │ │ │ ├── 📄 inviteModal.tsx
│ │ │ │ │ ├── 📄 joinRequestModal.tsx
│ │ │ │ │ ├── 📄 joinRequestsSection.tsx
│ │ │ │ │ ├── 📄 listView.tsx
│ │ │ │ │ ├── 📄 memberPerformanceDashboard.tsx
│ │ │ │ │ ├── 📄 treeDepartmentMembersView.tsx
│ │ │ │ │ ├── 📄 treeDepartmentsView.tsx
│ │ │ │ │ ├── 📄 treeMemberDashboardView.tsx
│ │ │ │ │ └── 📄 viewToggles.tsx
│ │ │ │ ├── 📄 analyticsTab.tsx
│ │ │ │ ├── 📄 collaborationTab.tsx
│ │ │ │ ├── 📄 index.tsx
│ │ │ │ ├── 📄 overviewTab.tsx
│ │ │ │ └── 📄 types.ts
│ │ │ └── 📁 ProjectCharter
│ │ │ ├── 📄 charterEditMode.tsx
│ │ │ ├── 📄 charterViewMode.tsx
│ │ │ ├── 📄 consolidated_projectCharterView.tsx
│ │ │ ├── 📄 index.tsx
│ │ │ ├── 📄 projectCharterView.tsx
│ │ │ ├── 📄 types.ts
│ │ │ └── 📄 versionHistory.tsx
│ │ ├── 📁 ProjectMember
│ │ │ └── 📁 Dashboard
│ │ │ ├── 📁 DocumentsVault
│ │ │ │ ├── 📄 documentActions.tsx
│ │ │ │ ├── 📄 documentFormModal.tsx
│ │ │ │ ├── 📄 documentList.tsx
│ │ │ │ ├── 📄 documentStats.tsx
│ │ │ │ ├── 📄 documentTemplateModal.tsx
│ │ │ │ ├── 📄 documentsVault.tsx
│ │ │ │ ├── 📄 index.tsx
│ │ │ │ ├── 📄 shareDocumentModal.tsx
│ │ │ │ ├── 📄 types.ts
│ │ │ │ └── 📄 uploadModal.tsx
│ │ │ ├── 📁 TasksTab
│ │ │ │ ├── 📄 taskDetailsModal.tsx
│ │ │ │ └── 📄 tasksTab.tsx
│ │ │ ├── 📄 index.tsx
│ │ │ ├── 📄 projectMemberDashboard.tsx
│ │ │ ├── 📄 teamsTab.tsx
│ │ │ └── 📄 types.ts
│ │ ├── 📁 SprintManager
│ │ │ ├── 📁 hooks
│ │ │ │ ├── 📄 useSprintTasks.ts
│ │ │ │ └── 📄 useSprints.ts
│ │ │ ├── 📁 types
│ │ │ │ └── 📄 sprint.types.ts
│ │ │ ├── 📁 utils
│ │ │ │ ├── 📄 constants.ts
│ │ │ │ └── 📄 sprintHelpers.ts
│ │ │ ├── 📄 createSprintModal.tsx
│ │ │ ├── 📄 index.tsx
│ │ │ ├── 📄 progressBar.tsx
│ │ │ ├── 📄 sprintCard.tsx
│ │ │ ├── 📄 sprintDetails.tsx
│ │ │ ├── 📄 sprintHeader.tsx
│ │ │ ├── 📄 sprintList.tsx
│ │ │ ├── 📄 sprintManager.tsx
│ │ │ ├── 📄 sprintTasks.tsx
│ │ │ ├── 📄 statusBadge.tsx
│ │ │ ├── 🎨 styles.css
│ │ │ ├── 📄 taskCard.tsx
│ │ │ └── 📄 taskPool.tsx
│ │ ├── 📁 TaskDetails
│ │ │ └── 📄 taskDetails.tsx
│ │ ├── 📁 Tasks
│ │ │ ├── 📄 tasks.tsx
│ │ │ └── 📄 types.ts
│ │ ├── 📁 TechnicalMentor
│ │ │ ├── 📁 Dashboard
│ │ │ │ └── 📄 index.tsx
│ │ │ └── 📁 Profile
│ │ │ └── 📄 technicalMentorProfilePage.tsx
│ │ └── 📁 User
│ │ ├── 📁 Dashboard
│ │ │ ├── 📁 CreateProjectModal
│ │ │ │ ├── 📄 createProjectModal.tsx
│ │ │ │ ├── 📄 index.tsx
│ │ │ │ ├── 📄 industrySelector.tsx
│ │ │ │ └── 📄 projectPhaseCard.tsx
│ │ │ ├── 📁 JoinProjectModal
│ │ │ │ ├── 📄 emptyState.tsx
│ │ │ │ ├── 📄 index.tsx
│ │ │ │ ├── 📄 joinProjectModal.tsx
│ │ │ │ ├── 📄 projectDetails.tsx
│ │ │ │ ├── 📄 searchSection.tsx
│ │ │ │ └── 📄 types.ts
│ │ │ ├── 📁 TasksStatus
│ │ │ │ └── 📄 index.tsx
│ │ │ ├── 📄 emptyState.tsx
│ │ │ ├── 📄 index.tsx
│ │ │ ├── 📄 invitationSection.tsx
│ │ │ ├── 📄 loadingState.tsx
│ │ │ ├── 📄 projectDetailsModal.tsx
│ │ │ ├── 📄 projectsSection.tsx
│ │ │ ├── 📄 successNotification.tsx
│ │ │ └── 📄 types.ts
│ │ ├── 📁 Help
│ │ │ └── 📄 help.tsx
│ │ ├── 📁 Login
│ │ │ └── 📄 login.tsx
│ │ ├── 📁 MyProjects
│ │ │ ├── 📁 constants
│ │ │ │ └── 📄 colours.ts
│ │ │ ├── 📁 utils
│ │ │ │ ├── 📄 categoryHelpers.ts
│ │ │ │ └── 📄 memberHelpers.ts
│ │ │ ├── 📄 emptyState.tsx
│ │ │ ├── 📄 index.tsx
│ │ │ ├── 📄 myProjects.tsx
│ │ │ ├── 📄 projectCard.tsx
│ │ │ ├── 📄 projectHeader.tsx
│ │ │ └── 📄 types.ts
│ │ ├── 📁 NotFound
│ │ │ └── 📄 notFound.tsx
│ │ ├── 📁 NotificationsPage
│ │ │ ├── 📄 notificationsPage.tsx
│ │ │ └── 📄 projectRequestsNotifcationsModal.tsx
│ │ ├── 📁 Profile
│ │ │ ├── 📄 profile.tsx
│ │ │ └── 📄 types.ts
│ │ ├── 📁 Settings
│ │ │ └── 📄 settings.tsx
│ │ └── 📁 Signup
│ │ └── 📄 signup.tsx
│ ├── 📁 services
│ │ ├── 📄 auth.service.ts
│ │ ├── 📄 formBuilder.client.ts
│ │ ├── 📄 formBuilder.service.ts
│ │ ├── 📄 iam_apiClient.ts
│ │ ├── 📄 pis.service.ts
│ │ ├── 📄 pisclient.ts
│ │ ├── 📄 tms.service.ts
│ │ └── 📄 tmsclient.ts
│ ├── 📁 types
│ │ ├── 📄 auth.ts
│ │ ├── 📄 index.ts
│ │ └── 📄 theme.ts
│ ├── 📁 utils
│ │ ├── 📄 projecthelpers.ts
│ │ └── 📄 taskstatusmapper.ts
│ ├── 🎨 App.css
│ ├── 📄 App.tsx
│ ├── 🎨 index.css
│ ├── 📄 main.tsx
│ └── 📄 vite-env.d.ts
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
└── 📄 vite.config.ts
