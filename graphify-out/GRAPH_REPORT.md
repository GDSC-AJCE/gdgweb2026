# Graph Report - newwebsite  (2026-12-17)

## Corpus Check
- 467 files · ~357,436 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 3, .rules 2, .woff2 2)

## Summary
- 3227 nodes · 9046 edges · 149 communities (117 shown, 32 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 106 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7ad902c9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- LeaderboardTable.tsx
- ProfileBody.tsx
- prefersReducedMotion
- mailer.ts
- [eventId]/page.tsx
- Button
- emailmd
- cx
- useGuideTravel.ts
- rig.ts
- OverviewTab.tsx
- react
- Button
- framer-motion
- Blankspace General Report
- ui.tsx
- tokens.ts
- adminNotifications.ts
- notification-center.tsx
- profileData.ts
- dependencies
- input.tsx
- index.ts
- CoreProfileModal.tsx
- SiteSection
- EventsManagementTab.tsx
- CreateEventModal.tsx
- [id]/page.tsx
- ui.tsx
- htmlBlocks.ts
- review
- reviews
- 3. The tasks
- mail-templates.ts
- HomePlayground.tsx
- math
- poses_guide.py
- data-table.tsx
- app/layout.tsx
- EventsListing.tsx
- export-web.mjs
- GDSC AJCE - Current Website Content & Assets Archive
- SitePreloader.tsx
- app/page.tsx
- Drawing
- resend.ts
- Perch
- build.py
- admin/page.tsx
- MindMarketGalleryPreview.tsx
- Mascot.tsx
- ApplicationsTab.tsx
- poses_base.py
- detail/types.ts
- TeamData.ts
- EventDashboardPage
- WebsiteManagementTab
- compilerOptions
- components.json
- gemini.ts
- CertificateGenerator
- CertificateStudio
- ProfileHeader.tsx
- ButtonGroupDialog.tsx
- events.ts
- EventFilterGrid.tsx
- AdminAuthScreens.tsx
- ⚡ 3. Platform Modules & Capabilities ("Many Options")
- 🤖 GDG on Campus AJCE — Universal Agent Rules & Constraints
- CustomImageUploader.tsx
- TemplateDialogs.tsx
- LabsExperimentsSection.tsx
- ThemeContext.tsx
- lucide-react
- @google/genai
- select/select.tsx
- LabsHeroCarousel.tsx
- SiteSection
- GdgCapsules.tsx
- clsx
- nodemailer
- @radix-ui/react-progress
- @radix-ui/react-radio-group@^1.5.1
- HomeEvents.tsx
- @radix-ui/react-separator
- assets/js/group.js
- assets/js/index.js
- ProgramDetailPage
- public/assets/js/group.js
- public/assets/js/index.js
- CertificateGenerator.tsx
- allowBuilds
- Footer.tsx
- Pose
- Claude Code Rules — GDG on Campus AJCE
- Gemini CLI Rules — GDG on Campus AJCE
- GDG AJCE Agent Rules & Architectural Constraints
- Onboarding.tsx
- [eventId]/page.tsx
- @radix-ui/react-switch
- MEMORY.md
- props.py
- button.tsx
- tree-view.tsx
- @radix-ui/react-tooltip
- logs
- @tanstack/react-table
- run
- poses_expressions.py
- team/page.tsx
- MindMarketHero.tsx
- date-time-picker.tsx
- WebsiteManagementTab
- next
- @radix-ui/react-avatar
- CustomFormBuilder.tsx
- postcss.config.mjs
- README.md
- vercel.json
- scripts
- icon-button.tsx
- remark-gfm
- AdminSidebar.tsx
- Footer.tsx
- design-system/page.tsx
- app/page.tsx
- NextStop.tsx
- Rig
- template-copy.tsx
- DetailContent.tsx
- mjml
- Badge
- home/HomeHero.tsx
- HomeManifesto.tsx
- mail
- UploadPreviousExecomModal
- PageHero.tsx
- TextLoop.tsx
- date-fns
- CreativeEventPoster.tsx
- sonner
- @radix-ui/react-dropdown-menu
- react-day-picker
- resend@^6.34.1

## God Nodes (most connected - your core abstractions)
1. `react` - 260 edges
2. `cn()` - 201 edges
3. `cx` - 163 edges
4. `Button` - 133 edges
5. `lucide-react` - 126 edges
6. `next` - 114 edges
7. `Button()` - 92 edges
8. `firebase` - 77 edges
9. `db` - 69 edges
10. `Input` - 60 edges

## Surprising Connections (you probably didn't know these)
- `📝 4. Memory Log & Directive History` --references--> `EventsManagementTab()`  [INFERRED]
  HEAD.md → components/admin/tabs/EventsManagementTab.tsx
- `3.5 T5: Gallery albums (public side)` --references--> `matchCollection()`  [INFERRED]
  reports/gdg-2026-27-task-report/REPORT.md → components/gallery/galleryData.ts
- `4. Shape, Surfaces & Components` --references--> `SiteSection()`  [INFERRED]
  design.md → components/site/SiteSection.tsx
- `3.2 T2: Team page, organisers together` --references--> `isChapterLead()`  [INFERRED]
  reports/gdg-2026-27-task-report/REPORT.md → components/team/teamHelpers.ts
- `3.3 T3: Backend control for the organiser count, and live team data` --references--> `isChapterLead()`  [INFERRED]
  reports/gdg-2026-27-task-report/REPORT.md → components/team/teamHelpers.ts

## Import Cycles
- 2-file cycle: `components/Onboarding.tsx -> context/AuthContext.tsx -> components/Onboarding.tsx`

## Communities (149 total, 32 thin omitted)

### Community 0 - "LeaderboardTable.tsx"
Cohesion: 0.08
Nodes (49): ALL_TIME, ALL_TRACKS, CURRENT_SEASON, DEFAULT_SEASONS, deriveSeasons(), launchConfetti(), LeaderboardEntry, LeaderboardTrack (+41 more)

### Community 1 - "ProfileBody.tsx"
Cohesion: 0.27
Nodes (12): handleStatusChange(), Block(), ProfileBody(), ProfileBodyProps, spotifyEmbedPath(), TAG_TINTS, TECH_ICONS, MemberProfile (+4 more)

### Community 2 - "prefersReducedMotion"
Cohesion: 0.09
Nodes (23): ACTIVITY_STEPS, MindMarketTracks(), OngoingEventItem, OngoingEventsSection(), SHOWCASE_EVENTS, GUIDE_LINES, HEADLINE, HeadlineLine (+15 more)

### Community 3 - "mailer.ts"
Cohesion: 0.06
Nodes (51): createGoogleCalendarUrl(), POST(), POST(), GET(), POST(), POST(), POST(), dynamic (+43 more)

### Community 4 - "[eventId]/page.tsx"
Cohesion: 0.09
Nodes (32): AiBrief, AiEventOption, ACCENT_SWATCHES, AI_MERGE_TAGS, AI_PRESETS, AiPreset, DEFAULT_DETAILS, DETAIL_FIELDS (+24 more)

### Community 5 - "Button"
Cohesion: 0.09
Nodes (60): EventRegistrationsDialog(), EventRegistrationsDialogProps, normalise(), PAYMENT_COLOR, Registration, text(), toDate(), AI_GOALS (+52 more)

### Community 6 - "emailmd"
Cohesion: 0.09
Nodes (12): emailmd@^0.13.2, html2canvas@^1.4.1, @radix-ui/react-label@^2.1.17, @radix-ui/react-tabs@^1.2.1, @types/matter-js@^0.20.2, @types/qrcode@^1.5.6, emailmd, html2canvas (+4 more)

### Community 7 - "cx"
Cohesion: 0.11
Nodes (30): AiBriefPanel(), AiBriefPanelProps, containsPreset(), Section(), togglePreset(), MergeTags(), MessageCard(), RecipientsCard() (+22 more)

### Community 8 - "useGuideTravel.ts"
Cohesion: 0.05
Nodes (74): back(), CloudJump, CloudPlace, cloudPlace(), easeIn(), easeOut(), edgeOf(), out() (+66 more)

### Community 9 - "rig.ts"
Cohesion: 0.08
Nodes (18): bezier(), FPS, sample(), MASCOT_ART, MASCOT_MOTION, BLINKERS, limbPath(), LIMBS (+10 more)

### Community 10 - "OverviewTab.tsx"
Cohesion: 0.09
Nodes (25): AnalyticsTab(), GDG_COLORS, formatLogDetails(), formatNumber(), GDG_COLORS, OverviewTab(), QuickAction(), toJsDate() (+17 more)

### Community 11 - "react"
Cohesion: 0.07
Nodes (17): metadata, metadata, metadata, metadata, BEYOND_EXPERIMENTS, LabsBeyondSection(), SlushArenaSection(), SlushHeroSection() (+9 more)

### Community 12 - "Button"
Cohesion: 0.21
Nodes (18): ExecomPage(), handleSubmit(), validateForm(), MASCOT_LINES, NotFound(), SUGGESTIONS, CustomFormRenderer(), PageHero() (+10 more)

### Community 13 - "framer-motion"
Cohesion: 0.09
Nodes (16): LoadingDemoPage(), ScrollDrawnPathProps, TRACKS, LoadingSpinnerProps, useFullPageLoader(), CloverPath(), DaisyPath(), GoogleLabsLoaderSize (+8 more)

### Community 14 - "Blankspace General Report"
Cohesion: 0.06
Nodes (35): BlankMentors: Collaborative Learning Groups, Blankspace General Report, Challenges and Solutions, Challenges Faced, Community Engagement, Community Growth and Development, Contact Information, Core Team 2023 (+27 more)

### Community 15 - "ui.tsx"
Cohesion: 0.06
Nodes (53): buildBlankTemplate(), run(), generate(), DeliveryDialogProps, submit(), submit(), NameDialogState, scrollToId() (+45 more)

### Community 16 - "tokens.ts"
Cohesion: 0.40
Nodes (4): DESIGN_TOKENS, DesignTokens, brandStyles, LABS_TOKENS

### Community 17 - "adminNotifications.ts"
Cohesion: 0.60
Nodes (5): ago(), buildAdminNotifications(), humanise(), initials(), toDate()

### Community 18 - "notification-center.tsx"
Cohesion: 0.14
Nodes (24): DatePickerShowcase(), DatePicker(), DatePickerProps, DateRangePicker(), DateRangePickerProps, daysInRange(), Footer(), isPresetActive() (+16 more)

### Community 19 - "profileData.ts"
Cohesion: 0.14
Nodes (17): Page(), ProfileSkeleton(), TeamMemberClient(), findLocalProfile(), normaliseProfile(), objList(), ProfileLink, ProfileProject (+9 more)

### Community 20 - "dependencies"
Cohesion: 0.04
Nodes (47): dependencies, canvas-confetti@^1.9.4, class-variance-authority@^0.7.1, firebase@^13.2.0, framer-motion@^12.43.0, @heroicons/react@^2.2.0, @internationalized/date@^3.12.4, lenis@^1.3.27 (+39 more)

### Community 21 - "input.tsx"
Cohesion: 0.07
Nodes (40): AvatarColor, AvatarSize, styles, CHIP_COLORS, ChipColor, ChipProps, ChipVariant, styles (+32 more)

### Community 22 - "index.ts"
Cohesion: 0.05
Nodes (48): Breadcrumb(), BreadcrumbItem(), BreadcrumbItemProps, BreadcrumbProps, IconComponent, ChevronRightSmall(), isActive(), NAV_ACCENTS (+40 more)

### Community 23 - "CoreProfileModal.tsx"
Cohesion: 0.06
Nodes (40): MDEditor, ExecomScheduler(), handleAddDay(), handleAssignSlot(), handleClearSlot(), handleRemoveDay(), saveSchedule(), ExecomSchedulerProps (+32 more)

### Community 24 - "SiteSection"
Cohesion: 0.16
Nodes (17): ContactPage(), metadata, FaqEntry, FaqList(), FaqListProps, ContactChannels(), CAMPUS_ADDRESS, CHAPTER_EMAIL (+9 more)

### Community 25 - "EventsManagementTab.tsx"
Cohesion: 0.12
Nodes (12): AdminTextArea, downloadIcsFile(), EVENT_COLOR_PALETTES_DARK, EVENT_COLOR_PALETTES_LIGHT, EventsManagementTab(), EventsManagementTabProps, getEventColor(), getGoogleCalendarUrl() (+4 more)

### Community 26 - "CreateEventModal.tsx"
Cohesion: 0.06
Nodes (42): TagGroupShowcase(), ExecomDriveSettingsModal(), cleanFirestoreData(), handleSave(), ExecomDriveSettingsModalProps, Tag(), TagGroup(), TimeField() (+34 more)

### Community 27 - "[id]/page.tsx"
Cohesion: 0.10
Nodes (23): CoreRedirectPage(), Certificate, MyCertificatesPage(), VerifyCertificate(), VerifyCertificatePage(), CertificateData, TemplateData, VerifyPage() (+15 more)

### Community 28 - "ui.tsx"
Cohesion: 0.18
Nodes (11): EmptyState(), EmptyStateProps, ReadinessItem, MenuAction, IconComponent, IconProps, PanelHeaderProps, PanelProps (+3 more)

### Community 29 - "htmlBlocks.ts"
Cohesion: 0.13
Nodes (31): alignOf(), BLOCK_TAGS, buttonBlock(), buttonFromElement(), ButtonPreset, convertHtmlToContents(), DEFAULT_BODY_VALUES, dividerBlock() (+23 more)

### Community 30 - "review"
Cohesion: 0.11
Nodes (17): concurrency, cancel-in-progress, group, name, runs-on, steps, types, jobs (+9 more)

### Community 31 - "reviews"
Cohesion: 0.06
Nodes (30): base_branches, drafts, enabled, chat, auto_reply, early_access, language, enabled (+22 more)

### Community 32 - "3. The tasks"
Cohesion: 0.10
Nodes (21): isChapterLead(), 1. Summary, 2. Who is on GitHub, 3.10 T10: About, the empty space under the heading, 3.11 T11: Admin, match the current layout, 3.12 T12: Admin bugs found, 3.13 T13: Final pass at phone width, 3.1 T1: Navbar and menu panel (+13 more)

### Community 33 - "mail-templates.ts"
Cohesion: 0.16
Nodes (30): TemplateStripProps, readStoredActiveId(), storeActiveId(), TemplateLibrary, useTemplateLibrary(), VisualEditorProps, assertSignedIn(), CloudListing (+22 more)

### Community 34 - "HomePlayground.tsx"
Cohesion: 0.10
Nodes (32): GDG, HEART, HomePlayground(), change(), draw(), react(), shuffle(), sweep() (+24 more)

### Community 35 - "math"
Cohesion: 0.05
Nodes (28): beckon(), camera(), draw(), flag(), fly(), leap(), mic(), peek() (+20 more)

### Community 36 - "poses_guide.py"
Cohesion: 0.10
Nodes (10): bow(), laugh(), look_around(), point_left(), stretch(), talk(), think(), _walk() (+2 more)

### Community 37 - "data-table.tsx"
Cohesion: 0.07
Nodes (41): ActionIconButton(), EventRowData, EventsDataTable(), EventsDataTableProps, SortChevron(), ActionMenu(), Customer, CUSTOMERS (+33 more)

### Community 38 - "app/layout.tsx"
Cohesion: 0.15
Nodes (8): generalSans, metadata, robotoMono, RootLayout(), viewport, AuthProvider(), DialogProvider(), ThemeInitScript()

### Community 39 - "EventsListing.tsx"
Cohesion: 0.11
Nodes (21): metadata, OngoingProgramsPage(), metadata, ProgramsPage(), metadata, PastProgramsPage(), ProgramsClient(), EventsListing() (+13 more)

### Community 40 - "export-web.mjs"
Cohesion: 0.09
Nodes (18): animations, camel(), data, DEFAULTS, easeIndex(), eases, here, limbs (+10 more)

### Community 41 - "GDSC AJCE - Current Website Content & Assets Archive"
Cohesion: 0.07
Nodes (26): Status, 1. General Organization & Contact Details, 2. Navigation Architecture, 3.1 Hero Section, 3.2 About Us Section, 3.3 Newsletter Teaser Section, 3.4 Gallery Section, 3.5 Frequently Asked Questions (FAQ) (+18 more)

### Community 42 - "SitePreloader.tsx"
Cohesion: 0.20
Nodes (12): Loading(), MascotHead(), MascotHeadProps, MASCOT_HEAD_ART, CELL_COLORS, CELLS, IntroPhase, playedFor() (+4 more)

### Community 43 - "app/page.tsx"
Cohesion: 0.08
Nodes (37): devDependencies, agentation@^3.1.2, baseline-browser-mapping@^2.11.35, coderabbit@^0.9.4, eslint@^9, eslint-config-next@16.4.6, @llm-guardrails/core@^0.4.1, postcss@^8.5.32 (+29 more)

### Community 44 - "Drawing"
Cohesion: 0.18
Nodes (3): bounds(), Drawing, segments()

### Community 45 - "resend.ts"
Cohesion: 0.18
Nodes (13): POST(), POST(), Recipient, SendEmailBody, GET(), dispatchResendEmail(), EmailRecipient, getResendConfig() (+5 more)

### Community 46 - "Perch"
Cohesion: 0.25
Nodes (10): HomeGallery(), SELECTED_RINGS, useChapterPhotos(), CtaPanelProps, Perch(), perches, removePerch(), setPerch() (+2 more)

### Community 47 - "build.py"
Cohesion: 0.10
Nodes (16): add_limbs(), blink(), compact_path(), import_art(), insert_at_end(), main(), number_parts(), run() (+8 more)

### Community 48 - "admin/page.tsx"
Cohesion: 0.10
Nodes (21): AdminPage(), TAB_METADATA, AdminLoadingScreen(), AdminHeader(), AddExecomMemberModal(), ChangeUserRoleModal(), RestrictedAccessCard(), AuditLogsTab() (+13 more)

### Community 49 - "MindMarketGalleryPreview.tsx"
Cohesion: 0.19
Nodes (11): Memories(), BENTO_SPANS, GDG_ACCENTS, LOCAL_FALLBACK_MEMORIES, mapToPreviewMemories(), MindMarketGalleryPreview(), PreviewMemory, GALLERY_CATEGORIES (+3 more)

### Community 50 - "Mascot.tsx"
Cohesion: 0.08
Nodes (29): ALL_MOODS, MascotPreviewPage(), MoodMeta, NEW_MOODS, ORIGINAL_MOODS, ShellProps, ContactFormOutcome, FIELD_REACTIONS (+21 more)

### Community 51 - "ApplicationsTab.tsx"
Cohesion: 0.11
Nodes (23): ApplicationsTab(), ApplicationsTabProps, LinkButton(), DateRangeValue, Skeleton(), SkeletonProps, SkeletonShape, SkeletonText() (+15 more)

### Community 53 - "detail/types.ts"
Cohesion: 0.08
Nodes (32): RegistrationWizardProps, InfoRow(), REGISTERED_LINES, RegistrationPanel(), RegistrationPanelProps, firstString(), mapProgramDoc(), ProgramData (+24 more)

### Community 54 - "TeamData.ts"
Cohesion: 0.31
Nodes (7): TAG_BY_CATEGORY, TagVariant, TeamRolesGrid(), EXECOM_CATEGORIES, ExecomCategory, GDG_ALUMNI_2026, getMemberCategory()

### Community 55 - "EventDashboardPage"
Cohesion: 0.36
Nodes (6): EventDashboardPage(), fetchTemplates(), handleSaveSettings(), handleTemplateDelete(), handleTemplateSave(), sanitizeForFirestore()

### Community 57 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 58 - "components.json"
Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 59 - "gemini.ts"
Cohesion: 0.33
Nodes (14): GET(), POST(), buildResponsiveGdgEmail(), buildShortlistedFormatEmail(), buildShortlistedUnlayerDesign(), buildUnlayerDesign(), EmailGenerationParams, formatGeminiErrorMessage() (+6 more)

### Community 60 - "CertificateGenerator"
Cohesion: 0.13
Nodes (7): CertificateGenerator(), handleDownloadCertificate(), handleElementPointerDown(), handleIssueCertificate(), renderToCanvas(), resolveElementText(), sendCertificateEmail()

### Community 61 - "CertificateStudio"
Cohesion: 0.12
Nodes (5): CertificateStudio(), drawFallbackBg(), getElementRenderText(), renderCanvas(), drawContent()

### Community 62 - "ProfileHeader.tsx"
Cohesion: 0.36
Nodes (5): HillsBackdrop(), collectSocials(), ProfileHeader(), SOCIAL_ICONS, SocialItem

### Community 63 - "ButtonGroupDialog.tsx"
Cohesion: 0.07
Nodes (44): BRAND_SWATCHES, BUTTON_ICONS, ButtonGroupConfig, DEFAULT_GROUP, escapeHtml(), GROUP_PRESETS, GroupAlign, GroupButton (+36 more)

### Community 64 - "events.ts"
Cohesion: 0.43
Nodes (7): derivePhase(), isRegistrationOpen(), MONTHS, parseDate(), shortDate(), toPublicEvent(), toSummary()

### Community 65 - "EventFilterGrid.tsx"
Cohesion: 0.22
Nodes (11): EVENT_FILTERS, EventFilter, EventFilters(), EventFiltersProps, EventGrid(), FilteredEventGrid(), FilteredEventGridProps, filterEvents() (+3 more)

### Community 66 - "AdminAuthScreens.tsx"
Cohesion: 0.67
Nodes (5): AdminRestrictedScreen(), AdminSignInScreen(), Badge(), Shell(), ButtonLink()

### Community 67 - "⚡ 3. Platform Modules & Capabilities ("Many Options")"
Cohesion: 0.13
Nodes (14): 📌 1. Chapter Identity & Purpose, 🔒 2. Strict Architectural Invariant: 100% Google Ecosystem, ⚡ 3. Platform Modules & Capabilities ("Many Options"), 🔄 5. Protocol for Updating the Memory, A. Program & Event Architecture (`/programs`, `/programs/ongoing`, `/programs/past`), B. Competitions & Seasonal Leaderboards (`/leaderboard`, Landing Page Section), C. Student & Member Portal (`/profile`), D. Executive & Core Administration Suite (`/core`, `/execom`) (+6 more)

### Community 68 - "🤖 GDG on Campus AJCE — Universal Agent Rules & Constraints"
Cohesion: 0.10
Nodes (19): 🧭 0. Agent Orchestration, Subagent Delegation & Role Protocol, 📌 1. Identity & Core Mission, 🔒 2. Strict Architectural Invariant: 100% Google Ecosystem, 🎨 3. Design System Constraints & Brand Tokens (`design.md`), 🕸️ 4. Graphify Knowledge Graph Constraints, 🐰 5. CodeRabbit ("Pod Rabbit") Agentic Review Workflow, 🛡️ 6. Runtime & Agent Guardrails (`lib/guardrails.ts`), 🚦 7. Platform Route Preservation (+11 more)

### Community 69 - "CustomImageUploader.tsx"
Cohesion: 0.47
Nodes (4): CustomImageUploaderProps, storage, processImageFile(), uploadCustomImage()

### Community 70 - "TemplateDialogs.tsx"
Cohesion: 0.29
Nodes (14): AiStudio(), DeleteDialogProps, DeleteTemplateDialog(), NameDialogProps, ReadinessRow(), SendRail(), AlertDialogAction, AlertDialogCancel (+6 more)

### Community 71 - "LabsExperimentsSection.tsx"
Cohesion: 0.40
Nodes (3): CAROUSEL_EXPERIMENTS, FILTER_TAGS, LabsExperimentsSection()

### Community 72 - "ThemeContext.tsx"
Cohesion: 0.20
Nodes (12): Toaster(), ToasterProps, applyToDocument(), isAdminPath(), readPreference(), Theme, THEME_INIT_SCRIPT, THEME_STORAGE_KEY (+4 more)

### Community 73 - "lucide-react"
Cohesion: 0.06
Nodes (31): DEPARTMENTS, ReorderExecomModal(), ParsedCandidate, PRESET_YEARS, UploadPreviousExecomModalProps, getOrganicShapePath(), GoogleLabsMemberCard(), LABS_COLOR_PALETTE (+23 more)

### Community 75 - "select/select.tsx"
Cohesion: 0.10
Nodes (28): DropdownContext, DropdownContextValue, DropdownGroupProps, DropdownItemProps, DropdownPopoverProps, DropdownProps, MENU_DIVIDER_COMPACT, MENU_ITEM (+20 more)

### Community 77 - "SiteSection"
Cohesion: 0.18
Nodes (15): ContactOrganizers(), pickOrganizers(), CARD_ACCENTS, HomeTeam(), MemberCardProps, TINTS, PortraitProps, SiteSection() (+7 more)

### Community 78 - "GdgCapsules.tsx"
Cohesion: 0.50
Nodes (3): CAPSULES, GdgCapsulesProps, LitCount

### Community 83 - "HomeEvents.tsx"
Cohesion: 0.15
Nodes (22): FeaturedEvent(), HomeEvents(), PHASE_ORDER, RelatedEvents(), AvatarStack(), AvatarStackProps, FALLBACK_COLORS, EventArt() (+14 more)

### Community 85 - "assets/js/group.js"
Cohesion: 0.29
Nodes (6): groupData, JSONpayload, loadRankings(), payload, populateRankings(), rankingsBody

### Community 86 - "assets/js/index.js"
Cohesion: 0.29
Nodes (6): individualData, JSONpayload, loadRankings(), payload, populateRankings(), rankingsBody

### Community 87 - "ProgramDetailPage"
Cohesion: 0.26
Nodes (11): ProgramDetailPage(), confirmRegistration(), handleNextStep(), handleRegister(), isRegistrationClosed(), capitalize(), DetailMeta(), formatLongDate() (+3 more)

### Community 88 - "public/assets/js/group.js"
Cohesion: 0.29
Nodes (6): groupData, JSONpayload, loadRankings(), payload, populateRankings(), rankingsBody

### Community 89 - "public/assets/js/index.js"
Cohesion: 0.29
Nodes (6): individualData, JSONpayload, loadRankings(), payload, populateRankings(), rankingsBody

### Community 90 - "CertificateGenerator.tsx"
Cohesion: 0.08
Nodes (19): NativeSelect, CertificatesTab(), CertificatesTabProps, Participant, CertificateElement, CertificateGeneratorProps, DEFAULT_CERTIFICATE_ELEMENTS, ElementType (+11 more)

### Community 91 - "allowBuilds"
Cohesion: 0.29
Nodes (6): allowBuilds, coderabbit, @firebase/util, protobufjs, sharp, minimumReleaseAgeExclude

### Community 92 - "Footer.tsx"
Cohesion: 0.14
Nodes (13): firebase/app, firebase/auth, firebase/firestore, firebase/storage, lucide-react, @firebase/app@0.16.5, @firebase/auth@1.13.9, @firebase/firestore@4.19.1 (+5 more)

### Community 94 - "Claude Code Rules — GDG on Campus AJCE"
Cohesion: 0.50
Nodes (3): Claude Code Rules — GDG on Campus AJCE, graphify, Invariants & Guardrails

### Community 95 - "Gemini CLI Rules — GDG on Campus AJCE"
Cohesion: 0.50
Nodes (3): Core Directives, Gemini CLI Rules — GDG on Campus AJCE, graphify

### Community 98 - "Onboarding.tsx"
Cohesion: 0.05
Nodes (39): ProfilePage(), save(), CoreProfileModal(), handleSave(), validateUsername(), COLLEGES, DEPARTMENTS, Onboarding() (+31 more)

### Community 99 - "[eventId]/page.tsx"
Cohesion: 0.04
Nodes (43): CertificateTemplate, Collaborator, Participant, Sponsor, Tab, CertificateBuilder(), CertificateBuilderProps, CertificateElement (+35 more)

### Community 104 - "props.py"
Cohesion: 0.17
Nodes (29): _ball(), _balloon(), _board(), _brows(), _bulb(), _camera(), _cap(), _ellipse() (+21 more)

### Community 105 - "button.tsx"
Cohesion: 0.09
Nodes (20): IconComponent, NotificationCenter(), NotificationCenterAction, NotificationCenterCategory, NotificationCenterProps, NotificationCenterStatus, NotificationCenterTab, NotificationVisual() (+12 more)

### Community 106 - "tree-view.tsx"
Cohesion: 0.10
Nodes (20): IconComponent, PillTab(), PillTabList(), PillTabListProps, PillTabVariant, styles, Thumb, AnimatedTreeCollection() (+12 more)

### Community 108 - "logs"
Cohesion: 0.40
Nodes (4): logs, file, problems, name

### Community 111 - "run"
Cohesion: 0.33
Nodes (11): run(), draw(), findPiece(), onClick(), onDown(), onMove(), onUp(), stir() (+3 more)

### Community 112 - "poses_expressions.py"
Cohesion: 0.10
Nodes (9): clap(), grumpy(), listen(), proud(), run(), shock(), shy(), sit() (+1 more)

### Community 114 - "team/page.tsx"
Cohesion: 0.18
Nodes (25): TeamPage(), AddExecomMemberModalProps, ReorderExecomModalProps, ExecomManagementTabProps, GoogleLabsMemberCardProps, MemberCard(), Portrait(), SiteEmpty() (+17 more)

### Community 116 - "MindMarketHero.tsx"
Cohesion: 0.15
Nodes (17): GoogleLabsPreloader(), BlueWavyRosette(), CoralDonut(), DaisyStarburst(), GoogleCodeToken(), InteractiveMascotVideo(), LimeClover(), Lottie (+9 more)

### Community 117 - "date-time-picker.tsx"
Cohesion: 0.24
Nodes (7): DateTimePicker(), formatOutput(), handlePreset(), handleSelectDay(), handleTimeChange(), DateTimePickerProps, PopoverContent

### Community 119 - "WebsiteManagementTab"
Cohesion: 0.20
Nodes (14): WebsiteManagementTabProps, SiteVisibilityContext, SiteVisibilityContextValue, SiteVisibilityProvider(), isLinkEnabled(), isPageEnabled(), createDefaultSiteVisibility(), findPageId() (+6 more)

### Community 120 - "next"
Cohesion: 0.07
Nodes (30): dynamic, revalidate, dynamic, GET(), revalidate, generateMetadata(), getEventData(), Page() (+22 more)

### Community 123 - "CustomFormBuilder.tsx"
Cohesion: 0.14
Nodes (17): EventData, ParticipantsListProps, CustomFormBuilderProps, fieldTypeLabels, FormField, TeamConfig, TeamMemberField, CustomFieldsForm() (+9 more)

### Community 134 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 141 - "icon-button.tsx"
Cohesion: 0.13
Nodes (17): IconButtonProps, IconButtonSize, IconComponent, IconLinkButton(), IconLinkButtonProps, styles, IconComponent, LinkButtonAnchorProps (+9 more)

### Community 144 - "AdminSidebar.tsx"
Cohesion: 0.11
Nodes (21): AdminHeaderProps, TAB_CATEGORY_MAP, AdminSidebar(), rowClass(), AdminSidebarProps, AdminTab, BRANCH_KEYS, IconComponent (+13 more)

### Community 147 - "Footer.tsx"
Cohesion: 0.09
Nodes (22): COLUMNS, externalProps(), Footer(), SOCIALS, FooterLetters(), Letter(), CAPSULES, FooterPlayground() (+14 more)

### Community 148 - "design-system/page.tsx"
Cohesion: 0.12
Nodes (26): BoardUIBreadcrumbShowcase(), BoardUILinkButtonShowcase(), BoardUISkeletonShowcase(), BoardUITabsShowcase(), CodeSnippet(), ColorSwatch(), DesignSystemPage(), Section() (+18 more)

### Community 149 - "app/page.tsx"
Cohesion: 0.10
Nodes (29): AboutPage(), metadata, LeaderboardPage(), Home(), SECTIONS, ABOUT_FAQ, BenefitItem, CHAPTER_WORKFLOW (+21 more)

### Community 155 - "NextStop.tsx"
Cohesion: 0.15
Nodes (16): EXTRA_STOPS, findNextStop(), findStop(), GUIDE_STOPS, GuideStop, GuideMascot(), useBriefly(), useCheer() (+8 more)

### Community 160 - "template-copy.tsx"
Cohesion: 0.11
Nodes (15): Pagination(), PaginationProps, paginationRange(), useIsCompact(), CopyContext, CopySettings, dataProps, dataText (+7 more)

### Community 165 - "DetailContent.tsx"
Cohesion: 0.50
Nodes (8): AboutTabs(), Agenda(), Coordinators(), DetailContent(), Media(), SectionHeading(), Speakers(), TabId

### Community 194 - "Badge"
Cohesion: 0.13
Nodes (22): COLLECTIONS, GalleryPage(), LightboxState, ALL_CATEGORY, deriveCategories(), FALLBACK_MEMORIES, GalleryMemory, LOCAL_GALLERY (+14 more)

### Community 197 - "home/HomeHero.tsx"
Cohesion: 0.29
Nodes (5): CallToAction(), CallToActionProps, HomeHero(), HomeHeroProps, MagneticButton()

### Community 255 - "HomeManifesto.tsx"
Cohesion: 0.27
Nodes (7): HomeManifesto(), STATEMENT, DRAWINGS, StatementSticker(), StickerName, ScrollStatement(), ScrollStatementProps

### Community 257 - "mail"
Cohesion: 0.67
Nodes (3): mail(), flight(), heading()

### Community 276 - "UploadPreviousExecomModal"
Cohesion: 0.36
Nodes (5): UploadPreviousExecomModal(), deduceTrack(), handleAddManualRow(), handleFileUpload(), handleParseText()

### Community 278 - "PageHero.tsx"
Cohesion: 0.13
Nodes (18): firstName(), greeting(), MASCOT_LINES, OverviewHero(), Tile(), TileProps, CURATED, DEFAULT_HERO_PHOTOS (+10 more)

### Community 279 - "TextLoop.tsx"
Cohesion: 0.21
Nodes (9): MindMarketContact(), fireConfetti(), handleMascotClick(), handleSubmit(), buildPath(), TextLoop(), TextLoopProps, gsap@^3.15.1 (+1 more)

### Community 310 - "CreativeEventPoster.tsx"
Cohesion: 0.15
Nodes (5): ASPECT_CLASSES, CREATIVE_POSTER_ARTS, CreativeEventPoster(), CreativeEventPosterProps, hashPosterSeed()

## Knowledge Gaps
- **1 isolated node(s):** `RFC-4180`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1232 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `LeaderboardTable.tsx`, `ProfileBody.tsx`, `prefersReducedMotion`, `[eventId]/page.tsx`, `Button`, `cx`, `useGuideTravel.ts`, `OverviewTab.tsx`, `Button`, `framer-motion`, `icon-button.tsx`, `ui.tsx`, `AdminSidebar.tsx`, `notification-center.tsx`, `Footer.tsx`, `design-system/page.tsx`, `app/page.tsx`, `input.tsx`, `index.ts`, `CoreProfileModal.tsx`, `EventsManagementTab.tsx`, `CreateEventModal.tsx`, `[id]/page.tsx`, `ui.tsx`, `PageHero.tsx`, `NextStop.tsx`, `SiteSection`, `template-copy.tsx`, `mail-templates.ts`, `HomePlayground.tsx`, `data-table.tsx`, `DetailContent.tsx`, `EventsListing.tsx`, `SitePreloader.tsx`, `app/page.tsx`, `Perch`, `admin/page.tsx`, `MindMarketGalleryPreview.tsx`, `Mascot.tsx`, `ApplicationsTab.tsx`, `CreativeEventPoster.tsx`, `ProfileHeader.tsx`, `ButtonGroupDialog.tsx`, `EventFilterGrid.tsx`, `Badge`, `AdminAuthScreens.tsx`, `home/HomeHero.tsx`, `TemplateDialogs.tsx`, `LabsExperimentsSection.tsx`, `CustomImageUploader.tsx`, `lucide-react`, `ThemeContext.tsx`, `select/select.tsx`, `LabsHeroCarousel.tsx`, `SiteSection`, `HomeEvents.tsx`, `ProgramDetailPage`, `CertificateGenerator.tsx`, `profileData.ts`, `Onboarding.tsx`, `[eventId]/page.tsx`, `dependencies`, `button.tsx`, `tree-view.tsx`, `team/page.tsx`, `MindMarketHero.tsx`, `date-time-picker.tsx`, `WebsiteManagementTab`, `next`, `CustomFormBuilder.tsx`, `TextLoop.tsx`, `HomeManifesto.tsx`?**
  _High betweenness centrality (0.279) - this node is a cross-community bridge._
- **What connects `RFC-4180` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `LeaderboardTable.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07514124293785311 - nodes in this community are weakly interconnected._
- **Why does `next` connect `next` to `LeaderboardTable.tsx`, `prefersReducedMotion`, `mailer.ts`, `Button`, `useGuideTravel.ts`, `react`, `Button`, `framer-motion`, `Footer.tsx`, `dependencies`, `app/page.tsx`, `index.ts`, `PageHero.tsx`, `SiteSection`, `EventsManagementTab.tsx`, `[id]/page.tsx`, `NextStop.tsx`, `data-table.tsx`, `app/layout.tsx`, `EventsListing.tsx`, `SitePreloader.tsx`, `app/page.tsx`, `resend.ts`, `Perch`, `MindMarketGalleryPreview.tsx`, `gemini.ts`, `ProfileHeader.tsx`, `Badge`, `home/HomeHero.tsx`, `LabsExperimentsSection.tsx`, `ThemeContext.tsx`, `lucide-react`, `LabsHeroCarousel.tsx`, `SiteSection`, `HomeEvents.tsx`, `CertificateGenerator.tsx`, `Onboarding.tsx`, `[eventId]/page.tsx`, `team/page.tsx`, `MindMarketHero.tsx`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Should `prefersReducedMotion` be split into smaller, more focused modules?**
  _Cohesion score 0.08717948717948718 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `lucide-react` to `LeaderboardTable.tsx`, `ProfileBody.tsx`, `prefersReducedMotion`, `useGuideTravel.ts`, `OverviewTab.tsx`, `react`, `Button`, `framer-motion`, `AdminSidebar.tsx`, `Footer.tsx`, `design-system/page.tsx`, `app/page.tsx`, `index.ts`, `CoreProfileModal.tsx`, `SiteSection`, `EventsManagementTab.tsx`, `CreateEventModal.tsx`, `[id]/page.tsx`, `NextStop.tsx`, `dependencies`, `HomePlayground.tsx`, `DetailContent.tsx`, `EventsListing.tsx`, `app/page.tsx`, `Perch`, `admin/page.tsx`, `MindMarketGalleryPreview.tsx`, `ApplicationsTab.tsx`, `detail/types.ts`, `CreativeEventPoster.tsx`, `ProfileHeader.tsx`, `EventFilterGrid.tsx`, `Badge`, `home/HomeHero.tsx`, `CustomImageUploader.tsx`, `LabsExperimentsSection.tsx`, `LabsHeroCarousel.tsx`, `SiteSection`, `HomeEvents.tsx`, `ProgramDetailPage`, `CertificateGenerator.tsx`, `Onboarding.tsx`, `[eventId]/page.tsx`, `team/page.tsx`, `MindMarketHero.tsx`, `date-time-picker.tsx`, `WebsiteManagementTab`, `next`, `CustomFormBuilder.tsx`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `mailer.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06418219461697723 - nodes in this community are weakly interconnected._