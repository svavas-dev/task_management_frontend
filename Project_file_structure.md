# File Tree: task_management_frontend

**Generated:** 6/27/2026, 4:22:00 PM
**Root Path:** `d:\VS_Code\Sthitih_Final_React\Folder\task_management_frontend`

├── public
│ ├── manifest.json
│ └── vite.svg
├── src
│ ├── Dashboards
│ │ └── ProjectDashboard
│ │ ├── projectDashboard.tsx
│ │ └── types.ts
│ ├── assets
│ │ ├── react.svg
│ │ └── standing-meerkats.webp
│ ├── components
│ │ ├── Calendar
│ │ │ ├── calendarGrid.tsx
│ │ │ ├── eventDetails.tsx
│ │ │ ├── eventModal.tsx
│ │ │ ├── eventTypes.ts
│ │ │ ├── index.tsx
│ │ │ └── types.ts
│ │ ├── Chatroom
│ │ │ ├── layout
│ │ │ │ ├── sidebar.tsx
│ │ │ │ └── topBar.tsx
│ │ │ └── modals
│ │ │ └── PollModal.tsx
│ │ ├── Header
│ │ │ ├── header.tsx
│ │ │ ├── index.tsx
│ │ │ ├── mentorAdvisorHeader.tsx
│ │ │ ├── notifications.tsx
│ │ │ ├── todaysEvents.tsx
│ │ │ └── types.ts
│ │ ├── MentorAdvisorProfile
│ │ │ ├── mentorAdvisorProfile.tsx
│ │ │ └── mentorAdvisorProfileCompletion.tsx
│ │ ├── RoutesProtection
│ │ │ ├── protectedRoute.tsx
│ │ │ └── publicOnlyRoute.tsx
│ │ ├── sidebar
│ │ │ ├── mentorAdvisorSidebar.tsx
│ │ │ ├── mentorSidebar.tsx
│ │ │ └── sidebar.tsx
│ │ ├── acceptInvite.tsx
│ │ ├── layout.tsx
│ │ ├── loadingSpinner.tsx
│ │ ├── mentorAdvisorLayout.tsx
│ │ └── skeleton.tsx
│ ├── config
│ │ ├── navigation.ts
│ │ └── routes.ts
│ ├── context
│ │ ├── authContext.tsx
│ │ ├── authProvider.tsx
│ │ └── types.ts
│ ├── hooks
│ │ ├── useAuth.ts
│ │ ├── useMentorProjects.ts
│ │ └── useProjectData.ts
│ ├── pages
│ │ ├── Advisor
│ │ │ ├── Dashboard
│ │ │ │ └── index.tsx
│ │ │ ├── Profile
│ │ │ │ └── advisorProfilePage.tsx
│ │ │ ├── designReview.tsx
│ │ │ ├── directives.tsx
│ │ │ └── mentorAdvisory.tsx
│ │ ├── Chatroom
│ │ │ ├── channel
│ │ │ │ ├── channelSwitcher.tsx
│ │ │ │ ├── createChannelModal.tsx
│ │ │ │ ├── joinChannelModal.tsx
│ │ │ │ ├── membersPanel.tsx
│ │ │ │ ├── mentorInvitationModal.tsx
│ │ │ │ └── moderatorSettings.tsx
│ │ │ ├── conversation
│ │ │ │ ├── conversationView.tsx
│ │ │ │ ├── joinThreadModal.tsx
│ │ │ │ ├── messageInput.tsx
│ │ │ │ ├── messageItem.tsx
│ │ │ │ ├── pollMessage.tsx
│ │ │ │ └── threadPanel.tsx
│ │ │ ├── friend
│ │ │ │ └── friendSearchModal.tsx
│ │ │ ├── group
│ │ │ │ ├── createGroupModal.tsx
│ │ │ │ └── groupList.tsx
│ │ │ ├── home
│ │ │ │ └── homeView.tsx
│ │ │ ├── messages
│ │ │ │ └── pinnedMessagesPage.tsx
│ │ │ ├── notifications
│ │ │ │ └── notificationsPage.tsx
│ │ │ ├── settings
│ │ │ └── MessagesPage.tsx
│ │ ├── FormBuilder
│ │ │ ├── components
│ │ │ │ └── emptyState.tsx
│ │ │ ├── pages
│ │ │ │ ├── analytics
│ │ │ │ │ └── formAnalyticsPage.tsx
│ │ │ │ ├── builder
│ │ │ │ │ ├── fieldPalette.tsx
│ │ │ │ │ ├── formBuilderPage.tsx
│ │ │ │ │ └── sortableField.tsx
│ │ │ │ ├── dashboard
│ │ │ │ │ └── dashboardPage.tsx
│ │ │ │ ├── public-form
│ │ │ │ │ ├── dynamicField.tsx
│ │ │ │ │ └── publicFormPage.tsx
│ │ │ │ ├── responses
│ │ │ │ │ └── responsesPage.tsx
│ │ │ │ └── settings
│ │ │ │ └── formSettingsPage.tsx
│ │ │ └── types
│ │ │ └── form.types.ts
│ │ ├── FunctionalMentor
│ │ │ ├── Dashboard
│ │ │ │ ├── Analytics
│ │ │ │ │ └── mentorAnalytics.tsx
│ │ │ │ ├── Communication
│ │ │ │ │ └── MessagingSystem.tsx
│ │ │ │ ├── Governance
│ │ │ │ │ └── mentorGovernance.tsx
│ │ │ │ ├── InvitationFlow
│ │ │ │ │ └── VacancyInvitationModal.tsx
│ │ │ │ ├── Notifications
│ │ │ │ │ └── mentorNotifications.tsx
│ │ │ │ ├── OnboardingFlow
│ │ │ │ │ ├── NICTagging.tsx
│ │ │ │ │ └── ProfileCompletion.tsx
│ │ │ │ ├── Settings
│ │ │ │ │ └── mentorSettings.tsx
│ │ │ │ ├── communicationTab.tsx
│ │ │ │ ├── governanceTab.tsx
│ │ │ │ ├── index.tsx
│ │ │ │ ├── overviewTab.tsx
│ │ │ │ └── profileTab.tsx
│ │ │ ├── Profile
│ │ │ │ └── mentorProfilePage.tsx
│ │ │ ├── ProfileIncomplete
│ │ │ ├── index.tsx
│ │ │ └── types.ts
│ │ ├── IndustryMentor
│ │ │ ├── Dashboard
│ │ │ │ └── index.tsx
│ │ │ └── Profile
│ │ │ └── industryMentorProfilePage.tsx
│ │ ├── Logs
│ │ │ └── projectLogs.tsx
│ │ ├── ProjectLeader
│ │ │ ├── Dashboard
│ │ │ │ ├── ResourcesTab
│ │ │ │ │ ├── BudgetPlanner
│ │ │ │ │ │ ├── budgetMetrics.tsx
│ │ │ │ │ │ ├── budgetModal.tsx
│ │ │ │ │ │ ├── budgetPlanner.tsx
│ │ │ │ │ │ ├── budgetPlansSection.tsx
│ │ │ │ │ │ ├── expenseDetailModal.tsx
│ │ │ │ │ │ ├── expenseModal.tsx
│ │ │ │ │ │ ├── expensesSection.tsx
│ │ │ │ │ │ ├── index.tsx
│ │ │ │ │ │ └── types.ts
│ │ │ │ │ ├── DocumentsVault
│ │ │ │ │ │ └── documentsVault.tsx
│ │ │ │ │ ├── FormsTab
│ │ │ │ │ │ └── formsTab.tsx
│ │ │ │ │ └── index.tsx
│ │ │ │ ├── TasksTab
│ │ │ │ │ ├── TaskDetailsModal
│ │ │ │ │ │ ├── constants.tsx
│ │ │ │ │ │ ├── helpers.ts
│ │ │ │ │ │ ├── historyContent.tsx
│ │ │ │ │ │ ├── index.tsx
│ │ │ │ │ │ ├── modalHeader.tsx
│ │ │ │ │ │ ├── overviewContent.tsx
│ │ │ │ │ │ ├── submissionCard.tsx
│ │ │ │ │ │ ├── taskDetailsModal.tsx
│ │ │ │ │ │ └── types.ts
│ │ │ │ │ ├── TaskViews
│ │ │ │ │ │ ├── kanbanView.tsx
│ │ │ │ │ │ ├── statusTabViews.tsx
│ │ │ │ │ │ ├── taskEditModal.tsx
│ │ │ │ │ │ ├── taskViewModal.tsx
│ │ │ │ │ │ └── taskViews.tsx
│ │ │ │ │ ├── blockerDetailsModal.tsx
│ │ │ │ │ ├── deniedDetailsModal.tsx
│ │ │ │ │ ├── index.tsx
│ │ │ │ │ ├── negotiationDetailsModal.tsx
│ │ │ │ │ ├── taskCompletionTrend.tsx
│ │ │ │ │ ├── taskCreateModal.tsx
│ │ │ │ │ ├── taskHeader.tsx
│ │ │ │ │ ├── taskMetrics.tsx
│ │ │ │ │ └── types.ts
│ │ │ │ ├── TeamTab
│ │ │ │ │ ├── tsFiles
│ │ │ │ │ │ ├── constants.ts
│ │ │ │ │ │ ├── types.ts
│ │ │ │ │ │ └── utils.ts
│ │ │ │ │ ├── index.tsx
│ │ │ │ │ ├── inviteModal.tsx
│ │ │ │ │ ├── joinRequestModal.tsx
│ │ │ │ │ ├── joinRequestsSection.tsx
│ │ │ │ │ └── memberPerformanceDashboard.tsx
│ │ │ │ ├── analyticsTab.tsx
│ │ │ │ ├── index.tsx
│ │ │ │ ├── overviewTab.tsx
│ │ │ │ └── types.ts
│ │ │ └── ProjectCharter
│ │ │ ├── charterEditMode.tsx
│ │ │ ├── charterViewMode.tsx
│ │ │ ├── consolidated_projectCharterView.tsx
│ │ │ ├── index.tsx
│ │ │ ├── projectCharterView.tsx
│ │ │ ├── types.ts
│ │ │ └── versionHistory.tsx
│ │ ├── ProjectMember
│ │ │ └── Dashboard
│ │ │ ├── DocumentsVault
│ │ │ │ ├── documentActions.tsx
│ │ │ │ ├── documentFormModal.tsx
│ │ │ │ ├── documentList.tsx
│ │ │ │ ├── documentStats.tsx
│ │ │ │ ├── documentTemplateModal.tsx
│ │ │ │ ├── documentsVault.tsx
│ │ │ │ ├── index.tsx
│ │ │ │ ├── shareDocumentModal.tsx
│ │ │ │ ├── types.ts
│ │ │ │ └── uploadModal.tsx
│ │ │ ├── TasksTab
│ │ │ │ ├── taskDetailsModal.tsx
│ │ │ │ └── tasksTab.tsx
│ │ │ ├── index.tsx
│ │ │ ├── teamsTab.tsx
│ │ │ └── types.ts
│ │ ├── SprintManager
│ │ │ ├── hooks
│ │ │ │ ├── useSprintTasks.ts
│ │ │ │ └── useSprints.ts
│ │ │ ├── types
│ │ │ │ └── sprint.types.ts
│ │ │ ├── utils
│ │ │ │ ├── constants.ts
│ │ │ │ └── sprintHelpers.ts
│ │ │ ├── createSprintModal.tsx
│ │ │ ├── index.tsx
│ │ │ ├── progressBar.tsx
│ │ │ ├── sprintCard.tsx
│ │ │ ├── sprintDetails.tsx
│ │ │ ├── sprintHeader.tsx
│ │ │ ├── sprintList.tsx
│ │ │ ├── sprintManager.tsx
│ │ │ ├── sprintTasks.tsx
│ │ │ ├── statusBadge.tsx
│ │ │ ├── styles.css
│ │ │ ├── taskCard.tsx
│ │ │ └── taskPool.tsx
│ │ ├── TaskDetails
│ │ │ └── taskDetails.tsx
│ │ ├── Tasks
│ │ │ ├── tasks.tsx
│ │ │ └── types.ts
│ │ ├── TechnicalMentor
│ │ │ ├── Dashboard
│ │ │ │ └── index.tsx
│ │ │ └── Profile
│ │ │ └── technicalMentorProfilePage.tsx
│ │ └── User
│ │ ├── Dashboard
│ │ │ ├── CreateProjectModal
│ │ │ │ ├── createProjectModal.tsx
│ │ │ │ ├── index.tsx
│ │ │ │ ├── industrySelector.tsx
│ │ │ │ └── projectPhaseCard.tsx
│ │ │ ├── JoinProjectModal
│ │ │ │ ├── emptyState.tsx
│ │ │ │ ├── index.tsx
│ │ │ │ ├── joinProjectModal.tsx
│ │ │ │ ├── projectDetails.tsx
│ │ │ │ ├── searchSection.tsx
│ │ │ │ └── types.ts
│ │ │ ├── TasksStatus
│ │ │ │ └── index.tsx
│ │ │ ├── emptyState.tsx
│ │ │ ├── index.tsx
│ │ │ ├── invitationSection.tsx
│ │ │ ├── loadingState.tsx
│ │ │ ├── projectDetailsModal.tsx
│ │ │ ├── projectsSection.tsx
│ │ │ ├── successNotification.tsx
│ │ │ └── types.ts
│ │ ├── Help
│ │ │ └── help.tsx
│ │ ├── Login
│ │ │ └── login.tsx
│ │ ├── MyProjects
│ │ │ ├── constants
│ │ │ │ └── colours.ts
│ │ │ ├── utils
│ │ │ │ ├── categoryHelpers.ts
│ │ │ │ └── memberHelpers.ts
│ │ │ ├── emptyState.tsx
│ │ │ ├── index.tsx
│ │ │ ├── projectCard.tsx
│ │ │ ├── projectHeader.tsx
│ │ │ └── types.ts
│ │ ├── NotFound
│ │ │ └── notFound.tsx
│ │ ├── NotificationsPage
│ │ │ ├── notificationsPage.tsx
│ │ │ └── projectRequestsNotifcationsModal.tsx
│ │ ├── Profile
│ │ │ ├── profile.tsx
│ │ │ └── types.ts
│ │ ├── Settings
│ │ │ └── settings.tsx
│ │ └── Signup
│ │ └── signup.tsx
│ ├── services
│ │ ├── auth.service.ts
│ │ ├── chat.service.ts
│ │ ├── chatclient.ts
│ │ ├── formBuilder.client.ts
│ │ ├── formBuilder.service.ts
│ │ ├── iam_apiClient.ts
│ │ ├── pis.service.ts
│ │ ├── pisclient.ts
│ │ ├── tms.service.ts
│ │ └── tmsclient.ts
│ ├── stores
│ │ ├── chatAppStore.ts
│ │ └── chatAuthStore.ts
│ ├── types
│ │ ├── auth.ts
│ │ ├── chatroom.ts
│ │ ├── index.ts
│ │ └── theme.ts
│ ├── utils
│ │ ├── chatSocket.ts
│ │ ├── emojiMap.ts
│ │ ├── projecthelpers.ts
│ │ └── taskstatusmapper.ts
│ ├── App.css
│ ├── App.tsx
│ ├── index.css
│ ├── main.tsx
│ └── vite-env.d.ts
├── .eslintrc.cjs
├── .gitignore
├── .hintrc
├── .npmrc
├── Project_file_structure.md
├── README.md
├── architecture_blueprint.md
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.cjs
├── tailwind.config.cjs
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.d.ts
├── vite.config.js
└── vite.config.ts
